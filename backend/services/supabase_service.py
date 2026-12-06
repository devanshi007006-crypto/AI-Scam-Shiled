import os
from typing import Any, Dict, List, Optional
import httpx
from fastapi import HTTPException


def is_supabase_configured() -> bool:
    url = os.getenv("SUPABASE_URL", "").strip()
    key = (os.getenv("SUPABASE_PUBLISHABLE_KEY") or os.getenv("SUPABASE_ANON_KEY") or "").strip()
    if not url or not key:
        return False
    if "your-project-ref" in url or "your-supabase-publishable" in key:
        return False
    return True


def _get_supabase_config() -> tuple[str, str]:
    url = os.getenv("SUPABASE_URL", "").strip().rstrip("/")
    key = (os.getenv("SUPABASE_PUBLISHABLE_KEY") or os.getenv("SUPABASE_ANON_KEY") or "").strip()
    return url, key


def _extract_bearer_token(authorization: Optional[str]) -> Optional[str]:
    if not authorization:
        return None
    parts = authorization.split(" ", 1)
    if len(parts) != 2 or parts[0].lower() != "bearer":
        return None
    token = parts[1].strip()
    return token or None


def validate_supabase_token(
    authorization: Optional[str],
    require_auth: bool = False,
) -> Optional[Dict[str, Any]]:
    """
    Validates a Supabase access token against Supabase Auth (/auth/v1/user).
    Never trusts user_id from frontend payloads; always derives identity from the verified token.
    """
    if not is_supabase_configured():
        return None

    token = _extract_bearer_token(authorization)
    if not token:
        if require_auth:
            raise HTTPException(status_code=401, detail="Authentication required. Please sign in.")
        return None

    base_url, api_key = _get_supabase_config()
    try:
        resp = httpx.get(
            f"{base_url}/auth/v1/user",
            headers={
                "apikey": api_key,
                "Authorization": f"Bearer {token}",
            },
            timeout=6.0,
        )
        if resp.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid or expired Supabase session.")
        user_data = resp.json()
        if not user_data.get("id"):
            raise HTTPException(status_code=401, detail="Authenticated user ID missing in token.")
        return {
            "id": user_data["id"],
            "email": user_data.get("email"),
            "access_token": token,
        }
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=503, detail="Unable to verify session with Supabase Auth.")


def _headers_for_user(access_token: str) -> Dict[str, str]:
    _, api_key = _get_supabase_config()
    return {
        "apikey": api_key,
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json",
    }


def _format_postgrest_error(resp: httpx.Response, action: str) -> str:
    code = ""
    msg = ""
    try:
        data = resp.json()
        if isinstance(data, dict):
            code = str(data.get("code") or "")
            msg = str(data.get("message") or data.get("hint") or "")
    except Exception:
        msg = (resp.text or "")[:180].strip()

    tag = f"{resp.status_code} {code}".strip()
    return f"{action} ({tag}): {msg}" if msg else f"{action} ({tag})."


def save_analysis_supabase(record: Dict[str, Any], user: Dict[str, Any]) -> None:
    """
    Inserts an anonymized/minimized analysis record into public.analysis_history.
    RLS enforces auth.uid() = user_id on Supabase.
    """
    base_url, _ = _get_supabase_config()
    local_analysis = {
        "input_type": record["input_type"],
        "risk_score": record.get("local_risk_score", record["risk_score"]),
        "risk_level": record["risk_level"],
        "detected_patterns": record.get("detected_patterns", []),
        "suspicious_phrases": record.get("suspicious_phrases", []),
        "extracted_urls": record.get("extracted_urls", []),
        "red_flags": record.get("red_flags", []),
        "url_analyses": record.get("url_analyses", []),
        "confidence_level": record.get("confidence_level", "Medium"),
        "confidence_score": record.get("confidence_score", 70),
        "analysis_limitations": record.get("analysis_limitations", []),
        "module_scores": record.get("module_scores", {}),
        "engine_mode": record.get("engine_mode", "local_only"),
        "gemini_status": record.get("gemini_status"),
    }

    payload = {
        "id": record["id"],
        "user_id": user["id"],
        "submitted_content_type": record["input_type"],
        "submitted_content_preview": record["input_preview"][:120],
        "risk_score": record["risk_score"],
        "risk_level": record["risk_level"],
        "detected_category": record["threat_category"],
        "local_analysis": local_analysis,
        "gemini_analysis": record.get("gemini_analysis"),
        "combined_explanation": record["explanation"],
        "recommendations": record.get("recommendations", []),
        "created_at": record["created_at"],
    }

    resp = httpx.post(
        f"{base_url}/rest/v1/analysis_history",
        headers={**_headers_for_user(user["access_token"]), "Prefer": "return=minimal"},
        json=payload,
        timeout=8.0,
    )
    if resp.status_code not in (200, 201):
        raise HTTPException(
            status_code=502,
            detail=_format_postgrest_error(resp, "Failed to save analysis to Supabase"),
        )


def _row_to_history_item(row: Dict[str, Any]) -> Dict[str, Any]:
    local = row.get("local_analysis") or {}
    gemini = row.get("gemini_analysis")
    recs = row.get("recommendations") or []
    red_flags = local.get("red_flags", [])

    result_obj = {
        "id": row["id"],
        "created_at": row["created_at"],
        "input_preview": row["submitted_content_preview"],
        "input_type": row["submitted_content_type"],
        "risk_score": row["risk_score"],
        "risk_level": row["risk_level"],
        "threat_category": row["detected_category"],
        "detected_patterns": local.get("detected_patterns", []),
        "suspicious_phrases": local.get("suspicious_phrases", []),
        "extracted_urls": local.get("extracted_urls", []),
        "red_flags": red_flags,
        "url_analyses": local.get("url_analyses", []),
        "explanation": row["combined_explanation"],
        "confidence_level": local.get("confidence_level", "Medium"),
        "confidence_score": local.get("confidence_score", 70),
        "analysis_limitations": local.get("analysis_limitations", []),
        "recommendations": recs,
        "module_scores": local.get("module_scores", {}),
        "ai_enhanced": bool(gemini),
        "ai_summary": gemini.get("simple_explanation") if isinstance(gemini, dict) else None,
        "engine_mode": local.get("engine_mode", "local_plus_gemini" if gemini else "local_only"),
        "local_risk_score": local.get("risk_score", row["risk_score"]),
        "gemini_analysis": gemini,
        "gemini_status": local.get("gemini_status"),
    }

    return {
        "id": row["id"],
        "created_at": row["created_at"],
        "input_preview": row["submitted_content_preview"],
        "input_type": row["submitted_content_type"],
        "risk_score": row["risk_score"],
        "risk_level": row["risk_level"],
        "threat_category": row["detected_category"],
        "red_flag_count": len(red_flags),
        "result": result_obj,
    }


def list_history_supabase(user: Dict[str, Any], limit: int = 100) -> List[Dict[str, Any]]:
    base_url, _ = _get_supabase_config()
    resp = httpx.get(
        f"{base_url}/rest/v1/analysis_history",
        headers=_headers_for_user(user["access_token"]),
        params={
            "select": "*",
            "user_id": f"eq.{user['id']}",
            "order": "created_at.desc",
            "limit": str(limit),
        },
        timeout=8.0,
    )
    if resp.status_code != 200:
        raise HTTPException(status_code=502, detail="Failed to load history from Supabase.")
    return [_row_to_history_item(row) for row in resp.json()]


def get_history_item_supabase(item_id: str, user: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    base_url, _ = _get_supabase_config()
    resp = httpx.get(
        f"{base_url}/rest/v1/analysis_history",
        headers=_headers_for_user(user["access_token"]),
        params={
            "select": "*",
            "id": f"eq.{item_id}",
            "user_id": f"eq.{user['id']}",
        },
        timeout=8.0,
    )
    if resp.status_code != 200:
        raise HTTPException(status_code=502, detail="Failed to query Supabase record.")
    rows = resp.json()
    return _row_to_history_item(rows[0]) if rows else None


def delete_history_item_supabase(item_id: str, user: Dict[str, Any]) -> bool:
    base_url, _ = _get_supabase_config()
    resp = httpx.delete(
        f"{base_url}/rest/v1/analysis_history",
        headers={**_headers_for_user(user["access_token"]), "Prefer": "return=representation"},
        params={
            "id": f"eq.{item_id}",
            "user_id": f"eq.{user['id']}",
        },
        timeout=8.0,
    )
    if resp.status_code not in (200, 204):
        raise HTTPException(status_code=502, detail="Failed to delete Supabase record.")
    if resp.status_code == 200:
        return len(resp.json()) > 0
    return True
