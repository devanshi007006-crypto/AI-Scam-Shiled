import json
import os
from typing import Dict, Optional
import httpx


def enhance_with_ai(
    sanitized_text: str,
    heuristic_summary: Dict,
) -> Optional[Dict]:
    """
    Optional AI API integration (Gemini or OpenAI-compatible).
    Never exposes keys to frontend. Gracefully returns None if no API key is configured
    or if the external call fails, so the local multi-layer engine always works.
    """
    provider = os.getenv("AI_PROVIDER", "").strip().lower()
    api_key = os.getenv("AI_API_KEY", "").strip()
    if not provider or not api_key:
        return None

    prompt = (
        "You are a cybersecurity analyst for AI Scam Shield. Review the following user-submitted text "
        "and our heuristic findings, and return a concise JSON object with keys: "
        '"ai_summary" (2-3 sentences explaining the scam psychology or legitimacy), '
        '"risk_adjustment" (integer between -10 and 10), and '
        '"extra_insight" (string or null).\n\n'
        f"Heuristic findings: {json.dumps(heuristic_summary)}\n"
        f"Submitted text (truncated): {sanitized_text[:1800]}"
    )

    try:
        if provider == "gemini":
            model = os.getenv("AI_MODEL", "gemini-2.0-flash").strip() or "gemini-2.0-flash"
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
            resp = httpx.post(
                url,
                json={
                    "contents": [{"parts": [{"text": prompt}]}],
                    "generationConfig": {"responseMimeType": "application/json", "temperature": 0.2},
                },
                timeout=8.0,
            )
            if resp.status_code == 200:
                raw_text = resp.json()["candidates"][0]["content"]["parts"][0]["text"]
                return json.loads(raw_text)

        elif provider == "openai":
            model = os.getenv("AI_MODEL", "gpt-4o-mini").strip() or "gpt-4o-mini"
            resp = httpx.post(
                "https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
                json={
                    "model": model,
                    "messages": [{"role": "user", "content": prompt}],
                    "response_format": {"type": "json_object"},
                    "temperature": 0.2,
                },
                timeout=8.0,
            )
            if resp.status_code == 200:
                raw_text = resp.json()["choices"][0]["message"]["content"]
                return json.loads(raw_text)
    except Exception:
        return None

    return None
