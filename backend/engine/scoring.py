from typing import Dict, List, Tuple
from .phishing import ModuleResult


def calculate_risk_score(
    phishing_res: ModuleResult,
    social_res: ModuleResult,
    url_res: ModuleResult,
    offer_res: ModuleResult,
    context_type: str = "auto",
    lowercase_text: str = "",
) -> Tuple[int, str, str, Dict[str, int]]:
    """
    6. Risk Scoring Engine
    Uses a weighted risk-scoring approach across all detection modules.
    Ensures a single weak indicator cannot trigger CRITICAL risk.
    """
    all_signals = (
        phishing_res.signals
        + social_res.signals
        + url_res.signals
        + offer_res.signals
    )

    # Weighted combination + synergy bonus for multiple independent red flags
    weighted = (
        phishing_res.score * 0.42
        + url_res.score * 0.30
        + offer_res.score * 0.36
        + social_res.score * 0.24
    )

    # Active module count bonus (multi-vector attack indicator)
    active_modules = sum(
        1 for s in (phishing_res.score, social_res.score, url_res.score, offer_res.score) if s >= 15
    )
    synergy_bonus = 0
    if active_modules >= 3:
        synergy_bonus = 18
    elif active_modules == 2:
        synergy_bonus = 10

    # Peak severity anchor so multi-signal critical requests (like AnyDesk + UPI PIN) aren't diluted
    peak = max(phishing_res.score, url_res.score, offer_res.score, social_res.score)
    raw_score = int(round(max(weighted + synergy_bonus, peak * 0.90 + synergy_bonus)))
    risk_score = max(0, min(100, raw_score))

    # Guardrail: Never assign HIGH or CRITICAL based on a single isolated weak/medium indicator
    high_or_crit_signals = [s for s in all_signals if s["severity"] in ("high", "critical")]
    if len(all_signals) <= 1 and len(high_or_crit_signals) == 0:
        risk_score = min(risk_score, 35)
    elif risk_score >= 75 and len(all_signals) <= 1:
        risk_score = 65

    if risk_score >= 75:
        risk_level = "CRITICAL"
    elif risk_score >= 50:
        risk_level = "HIGH"
    elif risk_score >= 25:
        risk_level = "MODERATE"
    else:
        risk_level = "LOW"

    # Determine primary threat category contextually
    threat_category = _determine_category(
        phishing_res, social_res, url_res, offer_res, risk_level, context_type, lowercase_text
    )

    module_scores = {
        "phishing": phishing_res.score,
        "social_engineering": social_res.score,
        "url_risk": url_res.score,
        "fake_offer": offer_res.score,
    }

    return risk_score, risk_level, threat_category, module_scores


def _determine_category(
    phishing_res: ModuleResult,
    social_res: ModuleResult,
    url_res: ModuleResult,
    offer_res: ModuleResult,
    risk_level: str,
    context_type: str,
    lowercase_text: str = "",
) -> str:
    if risk_level == "LOW":
        return "Legitimate / Low-Risk Communication"

    all_cats = (
        phishing_res.patterns
        + offer_res.patterns
        + url_res.patterns
        + social_res.patterns
    )
    joined = " ".join(all_cats).lower()
    has_job_context = context_type == "job_offer" or any(
        kw in lowercase_text for kw in ("job", "internship", "offer letter", "recruiter", "hiring", "work from home")
    )
    has_prize_context = "lottery" in joined or "reward" in joined or any(
        kw in lowercase_text for kw in ("lottery", "jackpot", "lucky draw", "bumper prize", "claim your prize")
    )

    if "gift card" in joined:
        return "Gift Card & Authority Impersonation Scam"
    if "tech support" in joined or ("remote access" in joined and "upi" not in joined):
        return "Tech Support & Remote Access Scam"
    if has_prize_context:
        return "Lottery & Prize Scam"
    if has_job_context and ("fake job" in joined or "advance-fee" in joined):
        return "Fake Job / Advance-Fee Scam"
    if "fake job" in joined or "task scam" in joined:
        return "Fake Job / Task Scam"
    if "upi" in joined or "remote access" in joined:
        return "UPI & Banking Fraud"
    if "advance-fee" in joined:
        return "Advance-Fee Fraud"
    if "investment" in joined or "task scam" in joined:
        return "Fake Investment / Task Scam"
    if "shopping" in joined:
        return "Fake Shopping / Discount Deal"
    if "kyc" in joined or "credential" in joined or "account takeover" in joined:
        return "Phishing & Credential Harvesting"
    if "impersonation" in joined or "coercion" in joined:
        return "Social Engineering & Impersonation"
    if url_res.score >= 30:
        return "Suspicious / Malicious Website Link"
    if context_type == "email":
        return "Suspicious Email"
    return "Suspicious Digital Communication"
