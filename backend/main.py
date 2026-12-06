import os
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from database import (
    delete_history_item,
    get_dashboard_stats,
    get_history_item,
    init_db,
    list_history,
    save_analysis,
)
from engine.explainer import generate_explanation
from engine.fake_offer import detect_fake_offers
from engine.phishing import detect_phishing
from engine.preprocessor import preprocess_text
from engine.recommender import generate_recommendations
from engine.scoring import calculate_risk_score
from engine.social_eng import detect_social_engineering
from engine.url_analyzer import analyze_single_url, analyze_urls_in_text
from models import (
    AnalysisResult,
    AnalyzeRequest,
    DashboardStats,
    EmailAnalyzeRequest,
    HistoryItem,
    UrlCheckRequest,
    UrlFinding,
)
from services.gemini_service import analyze_with_vertex_gemini, is_vertex_configured
from services.supabase_service import (
    delete_history_item_supabase,
    get_history_item_supabase,
    is_supabase_configured,
    list_history_supabase,
    save_analysis_supabase,
    validate_supabase_token,
)

load_dotenv()
init_db()

app = FastAPI(
    title="AI Scam Shield API",
    description="Explainable digital scam detection and prevention engine.",
    version="2.0.0",
)

DEFAULT_LOCAL_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
]
raw_cors_origins = os.getenv("CORS_ORIGINS", "")
parsed_env_origins = [
    o.strip().rstrip("/")
    for o in raw_cors_origins.split(",")
    if o.strip() and o.strip() != "*"
]
allowed_origins = list(dict.fromkeys(DEFAULT_LOCAL_ORIGINS + parsed_env_origins))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"^https://[a-zA-Z0-9-]+\.vercel\.app$",
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept", "Origin", "X-Requested-With"],
)


def _persist_record(record: Dict[str, Any], user: Optional[Dict[str, Any]]) -> tuple[bool, Optional[str]]:
    if is_supabase_configured():
        if not user:
            return False, "Not signed in; history was not saved to Supabase."
        try:
            save_analysis_supabase(record, user)
            return True, None
        except HTTPException as exc:
            return False, str(exc.detail)
        except Exception:
            return False, "Unable to reach Supabase to save analysis history."
    else:
        try:
            save_analysis(record)
            return True, None
        except Exception:
            return False, "Failed to save analysis to local SQLite history."


def _compute_stats_from_items(items: List[Dict[str, Any]]) -> Dict[str, Any]:
    total = len(items)
    if total == 0:
        return {
            "total_analyses": 0,
            "threats_detected": 0,
            "safe_count": 0,
            "average_risk_score": 0.0,
            "category_distribution": [],
            "risk_distribution": [
                {"level": "LOW", "count": 0},
                {"level": "MODERATE", "count": 0},
                {"level": "HIGH", "count": 0},
                {"level": "CRITICAL", "count": 0},
            ],
            "recent_activity": [],
        }

    threats = sum(1 for i in items if i["risk_level"] in ("HIGH", "CRITICAL", "MODERATE"))
    safe_count = sum(1 for i in items if i["risk_level"] == "LOW")
    avg_score = round(sum(i["risk_score"] for i in items) / total, 1)

    cat_counts: Dict[str, int] = {}
    risk_counts = {"LOW": 0, "MODERATE": 0, "HIGH": 0, "CRITICAL": 0}
    for item in items:
        cat = item["threat_category"]
        cat_counts[cat] = cat_counts.get(cat, 0) + 1
        lvl = item["risk_level"]
        if lvl in risk_counts:
            risk_counts[lvl] += 1

    category_distribution = [
        {"category": k, "count": v}
        for k, v in sorted(cat_counts.items(), key=lambda x: x[1], reverse=True)[:6]
    ]
    risk_distribution = [{"level": k, "count": v} for k, v in risk_counts.items()]

    return {
        "total_analyses": total,
        "threats_detected": threats,
        "safe_count": safe_count,
        "average_risk_score": avg_score,
        "category_distribution": category_distribution,
        "risk_distribution": risk_distribution,
        "recent_activity": items[:5],
    }


def _run_full_analysis(content: str, context_type: str = "auto", sender_info: Optional[str] = None) -> dict:
    combined_input = f"{content} (Sender: {sender_info})" if sender_info else content
    prep = preprocess_text(combined_input)

    phishing_res = detect_phishing(prep, context_type=context_type)
    social_res = detect_social_engineering(prep)
    url_res, url_analyses = analyze_urls_in_text(prep)
    offer_res = detect_fake_offers(prep)

    local_risk_score, risk_level, threat_category, module_scores = calculate_risk_score(
        phishing_res,
        social_res,
        url_res,
        offer_res,
        context_type=context_type,
        lowercase_text=prep.lowercase_text,
    )
    risk_score = local_risk_score

    red_flags = phishing_res.signals + url_res.signals + offer_res.signals + social_res.signals
    sev_order = {"critical": 0, "high": 1, "medium": 2, "low": 3}
    red_flags.sort(key=lambda x: sev_order.get(x["severity"], 4))

    suspicious_phrases = list(
        dict.fromkeys(
            phishing_res.phrases + url_res.phrases + offer_res.phrases + social_res.phrases
        )
    )
    detected_patterns = list(
        dict.fromkeys(
            phishing_res.patterns + url_res.patterns + offer_res.patterns + social_res.patterns
        )
    )

    explanation, confidence_level, confidence_score, limitations = generate_explanation(
        prep, risk_score, risk_level, threat_category, red_flags, url_analyses, module_scores
    )

    # Hybrid Fusion: Vertex AI Gemini contextual analysis (falls back cleanly to local-only)
    gemini_out, gemini_status = analyze_with_vertex_gemini(
        prep.sanitized_text,
        prep.urls,
        {
            "local_risk_score": local_risk_score,
            "risk_level": risk_level,
            "threat_category": threat_category,
            "local_red_flags": [r["title"] for r in red_flags],
        },
    )

    ai_enhanced = False
    ai_summary = None
    engine_mode = "local_only"

    if gemini_out and isinstance(gemini_out, dict):
        ai_enhanced = True
        engine_mode = "local_plus_gemini"
        ai_summary = gemini_out.get("simple_explanation")

        # Configurable bounded fusion: Gemini cannot overwrite the local score
        try:
            delta_weight = float(os.getenv("GEMINI_SCORE_DELTA_WEIGHT", "1.0"))
        except ValueError:
            delta_weight = 1.0
        delta_weight = max(0.0, min(1.0, delta_weight))

        raw_delta = gemini_out.get("suggested_delta", 0)
        if isinstance(raw_delta, int):
            bounded_delta = max(-10, min(10, int(round(raw_delta * delta_weight))))
            risk_score = max(0, min(100, local_risk_score + bounded_delta))
            risk_level = (
                "CRITICAL" if risk_score >= 75 else "HIGH" if risk_score >= 50 else "MODERATE" if risk_score >= 25 else "LOW"
            )

    recommendations = generate_recommendations(
        risk_level=risk_level,
        threat_category=threat_category,
        red_flags=red_flags,
        has_urls=len(prep.urls) > 0,
    )

    preview = prep.sanitized_text[:110] + ("..." if len(prep.sanitized_text) > 110 else "")
    return {
        "id": str(uuid.uuid4()),
        "created_at": datetime.now(timezone.utc).isoformat(),
        "input_preview": preview,
        "input_type": context_type,
        "risk_score": risk_score,
        "risk_level": risk_level,
        "threat_category": threat_category,
        "detected_patterns": detected_patterns,
        "suspicious_phrases": suspicious_phrases,
        "extracted_urls": prep.urls,
        "red_flags": red_flags,
        "url_analyses": url_analyses,
        "explanation": explanation,
        "confidence_level": confidence_level,
        "confidence_score": confidence_score,
        "analysis_limitations": limitations,
        "recommendations": recommendations,
        "module_scores": module_scores,
        "ai_enhanced": ai_enhanced,
        "ai_summary": ai_summary,
        "engine_mode": engine_mode,
        "local_risk_score": local_risk_score,
        "gemini_analysis": gemini_out,
        "gemini_status": gemini_status,
    }


@app.get("/api/health")
def health_check():
    vertex_configured = is_vertex_configured()
    supabase_configured = is_supabase_configured()
    return {
        "status": "ok",
        "service": "AI Scam Shield",
        "ai_api_configured": vertex_configured,
        "vertex_ai_configured": vertex_configured,
        "supabase_configured": supabase_configured,
        "engine_mode": "local_plus_gemini" if vertex_configured else "local_multi_layer_engine",
    }


@app.post("/api/analyze", response_model=AnalysisResult)
def analyze_content(req: AnalyzeRequest, authorization: Optional[str] = Header(default=None)):
    user = validate_supabase_token(authorization, require_auth=is_supabase_configured())
    result = _run_full_analysis(req.content, context_type=req.context_type, sender_info=req.sender_info)
    if req.save_history:
        saved, save_err = _persist_record(result, user)
        result["history_saved"] = saved
        result["history_save_error"] = save_err
    return result


@app.post("/api/analyze-email", response_model=AnalysisResult)
def analyze_email(req: EmailAnalyzeRequest, authorization: Optional[str] = Header(default=None)):
    user = validate_supabase_token(authorization, require_auth=is_supabase_configured())
    parts = []
    if req.subject:
        parts.append(f"Subject: {req.subject.strip()}")
    parts.append(req.body.strip())
    if req.urls:
        clean_urls = [u.strip() for u in req.urls if u.strip()]
        if clean_urls:
            parts.append("Links: " + " ".join(clean_urls))

    sender_label = " ".join(
        p for p in [req.sender_display_name, f"<{req.sender_email}>" if req.sender_email else None] if p
    )
    result = _run_full_analysis("\n\n".join(parts), context_type="email", sender_info=sender_label or None)

    if req.sender_display_name and req.sender_email and "@" in req.sender_email:
        disp = req.sender_display_name.lower()
        domain = req.sender_email.split("@")[-1].lower().strip()
        free_domains = {"gmail.com", "yahoo.com", "outlook.com", "hotmail.com", "proton.me", "protonmail.com"}
        official_keywords = ("bank", "sbi", "hdfc", "icici", "paypal", "amazon", "support", "security", "hr", "tax", "rbi")
        if any(kw in disp for kw in official_keywords) and domain in free_domains:
            result["red_flags"].insert(
                0,
                {
                    "id": "email_sender_mismatch",
                    "title": "Display Name vs. Free Email Domain Mismatch",
                    "category": "Sender Spoofing",
                    "severity": "high",
                    "evidence": f"{req.sender_display_name} <{req.sender_email}>",
                    "why_it_matters": f"Official organizations do not send security, banking, or HR emails from free public domains like {domain}.",
                    "source_module": "Email Header Analyzer",
                    "score_contribution": 22,
                    "recommended_action": "Verify the sender domain independently before replying or clicking any link.",
                },
            )
            result["detected_patterns"] = list(dict.fromkeys(["Sender Spoofing"] + result["detected_patterns"]))
            result["risk_score"] = min(100, result["risk_score"] + 18)
            sc = result["risk_score"]
            result["risk_level"] = "CRITICAL" if sc >= 75 else "HIGH" if sc >= 50 else "MODERATE" if sc >= 25 else "LOW"

    if req.save_history:
        saved, save_err = _persist_record(result, user)
        result["history_saved"] = saved
        result["history_save_error"] = save_err
    return result


@app.post("/api/check-url", response_model=UrlFinding)
def check_url(req: UrlCheckRequest, authorization: Optional[str] = Header(default=None)):
    user = validate_supabase_token(authorization, require_auth=is_supabase_configured())
    finding = analyze_single_url(req.url)
    if req.save_history:
        risk_score = finding["risk_score"]
        risk_level = (
            "CRITICAL" if risk_score >= 75 else "HIGH" if risk_score >= 50 else "MODERATE" if risk_score >= 25 else "LOW"
        )
        red_flags = [
            {
                "id": f"url_check_{idx}",
                "title": f"URL Indicator ({finding['domain']})",
                "category": "Website Safety Check",
                "severity": "high" if risk_score >= 50 else "medium" if risk_score >= 25 else "low",
                "evidence": finding["normalized_url"],
                "why_it_matters": msg,
                "source_module": "URL Risk Analysis Module",
            }
            for idx, msg in enumerate(finding["verified_findings"])
            if "uses HTTPS scheme" not in msg
        ]
        recs = generate_recommendations(risk_level, "Suspicious / Malicious Website Link", red_flags, has_urls=True)
        record = {
            "id": str(uuid.uuid4()),
            "created_at": datetime.now(timezone.utc).isoformat(),
            "input_preview": finding["normalized_url"][:110],
            "input_type": "website_url",
            "risk_score": risk_score,
            "risk_level": risk_level,
            "threat_category": "Website Safety Check" if risk_level == "LOW" else "Suspicious / Malicious Website Link",
            "detected_patterns": [p for p in ["Shortened URL" if finding["is_shortener"] else "", "Lookalike Domain" if finding["lookalike_target"] else "", "IP Address URL" if finding["is_ip_address"] else ""] if p],
            "suspicious_phrases": [finding["normalized_url"]] if risk_score >= 25 else [],
            "extracted_urls": [finding["normalized_url"]],
            "red_flags": red_flags,
            "url_analyses": [finding],
            "explanation": " ".join(finding["verified_findings"]) or "Static URL inspection completed.",
            "confidence_level": "Medium",
            "confidence_score": 76,
            "analysis_limitations": finding["unconfirmed_indicators"] or ["Static URL inspection only; target page was never opened."],
            "recommendations": recs,
            "module_scores": {"phishing": 0, "social_engineering": 0, "url_risk": risk_score, "fake_offer": 0},
            "ai_enhanced": False,
            "ai_summary": None,
            "engine_mode": "local_only",
            "local_risk_score": risk_score,
            "gemini_analysis": None,
            "gemini_status": "Static URL inspection only.",
        }
        saved, save_err = _persist_record(record, user)
        finding["history_saved"] = saved
        finding["history_save_error"] = save_err
    return finding


@app.get("/api/history", response_model=List[HistoryItem])
def get_history(limit: int = 100, authorization: Optional[str] = Header(default=None)):
    if is_supabase_configured():
        user = validate_supabase_token(authorization, require_auth=True)
        return list_history_supabase(user, limit=limit)
    return list_history(limit=limit)


@app.get("/api/history/{item_id}", response_model=HistoryItem)
def get_single_history(item_id: str, authorization: Optional[str] = Header(default=None)):
    if is_supabase_configured():
        user = validate_supabase_token(authorization, require_auth=True)
        item = get_history_item_supabase(item_id, user)
    else:
        item = get_history_item(item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Analysis record not found.")
    return item


@app.delete("/api/history/{item_id}")
def remove_history(item_id: str, authorization: Optional[str] = Header(default=None)):
    if is_supabase_configured():
        user = validate_supabase_token(authorization, require_auth=True)
        deleted = delete_history_item_supabase(item_id, user)
    else:
        deleted = delete_history_item(item_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Analysis record not found.")
    return {"deleted": True, "id": item_id}


@app.get("/api/stats", response_model=DashboardStats)
def dashboard_stats(authorization: Optional[str] = Header(default=None)):
    if is_supabase_configured():
        user = validate_supabase_token(authorization, require_auth=True)
        items = list_history_supabase(user, limit=500)
        return _compute_stats_from_items(items)
    return get_dashboard_stats()
