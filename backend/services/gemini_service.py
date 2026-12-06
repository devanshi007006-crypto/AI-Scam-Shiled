import json
import os
from typing import Any, Dict, List, Literal, Optional, Tuple
from pydantic import BaseModel, Field, ValidationError


class GeminiStructuredOutput(BaseModel):
    contextual_intent: str = Field(..., min_length=3, max_length=600)
    social_engineering_patterns: List[str] = Field(default_factory=list, max_length=8)
    simple_explanation: str = Field(..., min_length=10, max_length=1200)
    recommended_actions: List[str] = Field(default_factory=list, max_length=6)
    risk_alignment: Literal["lower", "consistent", "higher"] = "consistent"
    suggested_delta: int = Field(default=0, ge=-10, le=10)


def is_vertex_configured() -> bool:
    project = os.getenv("GOOGLE_CLOUD_PROJECT", "").strip()
    location = os.getenv("GOOGLE_CLOUD_LOCATION", "").strip()
    if not project or not location or "your-gcp-project" in project:
        return False
    return True


def analyze_with_vertex_gemini(
    sanitized_text: str,
    extracted_urls: List[str],
    local_summary: Dict[str, Any],
) -> Tuple[Optional[Dict[str, Any]], str]:
    """
    Dedicated Gemini Vertex AI service using google-genai SDK and Application Default Credentials (ADC).
    Never uses or exposes a Gemini API key.
    Returns (structured_result_dict_or_None, status_message).
    """
    project = os.getenv("GOOGLE_CLOUD_PROJECT", "").strip()
    location = os.getenv("GOOGLE_CLOUD_LOCATION", "").strip() or "us-central1"
    use_enterprise = os.getenv("GOOGLE_GENAI_USE_ENTERPRISE", "true").strip().lower() == "true"
    model_name = os.getenv("GEMINI_MODEL", "gemini-2.0-flash").strip() or "gemini-2.0-flash"

    if not project or "your-gcp-project" in project:
        return None, "Vertex AI not configured (GOOGLE_CLOUD_PROJECT unset); using local engine only."

    try:
        from google import genai
        from google.genai import types

        http_options = types.HttpOptions(timeout=12000)
        client = genai.Client(
            vertexai=True,
            project=project,
            location=location,
            http_options=http_options,
        )

        prompt = (
            "You are a cybersecurity analyst for AI Scam Shield. Analyze the user-submitted text "
            "alongside our local rule-based findings.\n\n"
            "STRICT RULES:\n"
            "1. Do NOT invent any URLs, phone numbers, UPI IDs, or quotes not present in the submitted text.\n"
            "2. Explain the contextual intent and social engineering tactics in plain, helpful language.\n"
            "3. Keep suggested_delta strictly between -10 and +10; never overwrite the local score.\n"
            "4. Return valid JSON matching the schema.\n\n"
            f"Extracted URLs (verified): {json.dumps(extracted_urls)}\n"
            f"Local Heuristic Summary: {json.dumps(local_summary)}\n"
            f"Submitted Text (truncated to 2000 chars): {sanitized_text[:2000]}"
        )

        response = client.models.generate_content(
            model=model_name,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=GeminiStructuredOutput,
                temperature=0.2,
            ),
        )

        raw_text = (response.text or "").strip()
        if not raw_text:
            return None, "Vertex AI returned an empty response; fell back to local engine."

        parsed = GeminiStructuredOutput.model_validate_json(raw_text)
        result = parsed.model_dump()
        result["model"] = model_name
        result["enterprise_mode"] = use_enterprise
        return result, f"Vertex AI ({model_name}) analysis completed."

    except ValidationError as exc:
        return None, f"Vertex AI returned malformed structured output ({exc.error_count()} validation error(s)); fell back to local engine."
    except TimeoutError:
        return None, "Vertex AI request timed out; fell back to local engine."
    except Exception as exc:
        err_msg = str(exc)
        if "429" in err_msg or "quota" in err_msg.lower() or "resource_exhausted" in err_msg.lower():
            return None, "Vertex AI quota exceeded; fell back to local engine."
        if "default credentials" in err_msg.lower() or "adc" in err_msg.lower() or "credentials" in err_msg.lower():
            return None, "Google Cloud Application Default Credentials not found; fell back to local engine."
        return None, "Vertex AI unavailable; fell back to local engine."
