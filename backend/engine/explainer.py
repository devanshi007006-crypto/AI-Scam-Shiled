from typing import Dict, List, Tuple
from .preprocessor import PreprocessedText


def generate_explanation(
    prep: PreprocessedText,
    risk_score: int,
    risk_level: str,
    threat_category: str,
    red_flags: List[Dict],
    url_analyses: List[Dict],
    module_scores: Dict[str, int],
) -> Tuple[str, str, int, List[str]]:
    """
    7. Explanation Generator
    Produces a clear, human-readable explanation of WHY content is flagged or safe,
    estimates confidence, and explicitly documents analysis limitations.
    """
    if risk_level == "LOW" and not red_flags:
        explanation = (
            "No strong scam indicators were detected in this content. "
            "The text does not request sensitive credentials (OTP, UPI PIN, passwords), "
            "does not apply coercive urgency, and contains no high-risk URL patterns. "
            "Always still verify the sender address or official app independently before taking financial actions."
        )
    elif risk_level == "LOW":
        explanation = (
            f"This content appears low risk (score {risk_score}/100), with only minor informational signals. "
            "There are no verified credential-harvesting or advance-fee indicators, though standard digital hygiene applies."
        )
    else:
        top_titles = [rf["title"] for rf in red_flags[:3]]
        active_names = [k.replace("_", " ").title() for k, v in module_scores.items() if v >= 15]
        explanation = (
            f"Heuristic risk score: {risk_score}/100 ({risk_level} risk) under '{threat_category}'. "
            f"Detection layers ({', '.join(active_names) or 'Heuristic Engine'}) flagged {len(red_flags)} indicator(s), "
            f"including: {'; '.join(top_titles)}. "
            "Note: This is a rule-based heuristic risk estimate based on observed text/URL patterns, not a verified scam probability."
        )

    # Confidence calculation
    signal_count = len(red_flags)
    if risk_level in ("HIGH", "CRITICAL") and signal_count >= 3:
        confidence_level = "High"
        confidence_score = 88
    elif signal_count >= 2 or (risk_level == "LOW" and prep.word_count >= 8):
        confidence_level = "Medium"
        confidence_score = 74
    else:
        confidence_level = "Moderate-Low"
        confidence_score = 58

    limitations: List[str] = [
        "Heuristic confidence reflects rule-match density and is not statistically calibrated against a labeled probability dataset.",
        "AI Scam Shield never automatically opens, executes, or renders submitted URLs or attachments for your safety.",
    ]
    if url_analyses:
        has_shortener = any(u.get("is_shortener") for u in url_analyses)
        if has_shortener:
            limitations.append("Shortened URL destinations cannot be safely expanded without external sandboxed resolution.")
        limitations.append("URL assessment relies on structural inspection, typosquatting checks, and configured reputation APIs rather than live page scraping.")
    if prep.word_count < 8 and not url_analyses:
        limitations.append("Short text inputs provide limited context; include full message headers or sender details for higher confidence.")

    return explanation, confidence_level, confidence_score, limitations
