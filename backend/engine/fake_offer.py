import re
from typing import Dict, List, Tuple
from .phishing import ModuleResult
from .preprocessor import PreprocessedText


# (pattern, weight, title, category, severity, why_it_matters)
FAKE_OFFER_PATTERNS: List[Tuple[str, int, str, str, str, str, str]] = [
    (
        r"\b(?:registration\s+fees?|security\s+deposits?|processing\s+fees?|training\s+fees?|refundable\s+deposits?|laptop\s+deposits?|kit\s+charges?|verification\s+fees?|handling\s+fees?)\b",
        34,
        "Advance-Fee / Processing Fee Request",
        "Advance-Fee Fraud",
        "critical",
        "Legitimate employers, banks, and lotteries NEVER ask candidates or winners to pay registration, processing, or security fees upfront.",
        "Refuse any upfront fee or deposit request and block the sender.",
    ),
    (
        r"\b(?:pay|send|transfer|deposit)\b.{0,30}(?:₹|\$|€|£|rs\.?|inr|\d+)\b.{0,35}\b(?:claim|unlock|receive|confirm|prize|reward|offer|job)\b|\b(?:claim|unlock)\b.{0,30}\b(?:by\s+paying|after\s+paying|pay)\b",
        32,
        "Pay-to-Claim Reward / Advance-Fee Transfer",
        "Advance-Fee Fraud",
        "critical",
        "Demanding a money transfer to unlock a prize, refund, or job offer is a classic advance-fee fraud pattern.",
        "Never transfer money to claim a prize or reward.",
    ),
    (
        r"\b(?:won|winner|lottery|jackpot|lucky\s+draw|bumper\s+prize|kbc\s+winner|mega\s+prize)\b.{0,45}(?:claim|lakh|crore|million|prize|reward|₹|\$|rs\.?|\d{3,})",
        32,
        "Unsolicited Prize / Lottery Winning Claim",
        "Lottery / Reward Scam",
        "high",
        "Unsolicited prize or lottery notifications are almost always advance-fee frauds designed to steal fees or banking details.",
        "Ignore unsolicited prize claims and never share personal or banking info to claim them.",
    ),
    (
        r"\b(?:guaranteed\s+(?:returns?|profit|income)|double\s+your\s+money|100%\s+risk[- ]free|daily\s+payout|earn\s+(?:₹|\$|rs\.?)\s*[\d,]+\s*(?:daily|per\s+day|a\s+day|hourly)|(?:₹|\$|rs\.?)\s*[\d,]+\s*(?:daily|per\s+day)\b.{0,30}\b(?:work\s+from\s+home|no\s+experience|no\s+interview|part[- ]time|telegram|whatsapp))\b",
        28,
        "Unrealistic Daily Earnings / Too-Good-To-Be-True Income",
        "Fake Job / Task Scam",
        "high",
        "Promises of unusually high daily income with vague work-from-home duties or no interview are a hallmark of fake job and task scams.",
        "Be skeptical of high daily payout promises with no interview or experience requirements.",
    ),
    (
        r"\b(?:like\s+videos|rate\s+(?:hotels|products|apps|restaurants)|review\s+tasks|prepaid\s+tasks|complete\s+simple\s+tasks|unlock\s+(?:higher[- ]paying\s+)?tasks|deposit\s+money\s+to\s+unlock)\b",
        30,
        "Suspicious Task-Completion / Deposit-to-Unlock Job",
        "Fake Job / Task Scam",
        "high",
        "Scammers lure victims with simple rating/liking tasks and then demand prepaid deposits to unlock higher-paying tasks.",
        "Never deposit money to unlock job tasks or withdraw earnings.",
    ),
    (
        r"\b(?:no\s+interview|no\s+experience\s+required)\b.{0,45}\b(?:telegram|whatsapp|earn|daily|work\s+from\s+home|hiring)\b|\b(?:contact\s+us\s+on|message\s+(?:our\s+)?(?:hr\s+manager|hr|manager)\s+on)\s+(?:telegram|whatsapp)\b",
        20,
        "Off-Platform Recruitment (Telegram/WhatsApp) or No-Interview Lure",
        "Fake Job / Task Scam",
        "medium",
        "Moving recruitment exclusively to Telegram/WhatsApp or skipping interviews altogether bypasses corporate verification.",
        "Verify job openings on the company's official careers page rather than Telegram or WhatsApp.",
    ),
    (
        r"\b(?:9[0-9]%\s+off|free\s+iphone|free\s+laptop|clearance\s+sale\s+ends\s+in\s+\d+\s+min)\b",
        20,
        "Extreme Discount / Free Flagship Bait",
        "Fake Shopping Deal",
        "medium",
        "Unrealistic 90%+ discounts on high-value electronics are used to lure shoppers onto fake checkout pages.",
        "Verify extreme discounts directly on the official brand store.",
    ),
]


def detect_fake_offers(prep: PreprocessedText) -> ModuleResult:
    """
    5. Fake Offer Detection Module
    Identifies fake job offers, upfront fee scams, unsolicited lotteries, unrealistic
    investment returns, and fake e-commerce mega-discounts.
    """
    text = prep.lowercase_text
    score = 0
    signals: List[Dict] = []
    phrases: List[str] = []
    patterns: List[str] = []

    for idx, (regex, weight, title, category, severity, why, action) in enumerate(FAKE_OFFER_PATTERNS):
        match = re.search(regex, text, re.IGNORECASE)
        if match:
            snippet = prep.normalized_text[match.start():match.end()]
            # Calibrate overlapping fraud-pattern indicators so we keep full evidence without over-scoring
            has_advance_fee = any(s["id"] == "offer_0" for s in signals)
            has_pay_to_claim = any(s["id"] == "offer_1" for s in signals)
            if idx == 1 and has_advance_fee:
                effective_weight = 10
            elif idx == 2 and (has_advance_fee or has_pay_to_claim):
                effective_weight = 20
            else:
                effective_weight = weight

            score += effective_weight
            phrases.append(snippet)
            patterns.append(category)
            signals.append(
                {
                    "id": f"offer_{idx}",
                    "title": title,
                    "category": category,
                    "severity": severity,
                    "evidence": snippet,
                    "why_it_matters": why,
                    "source_module": "Fake Offer Detection Module",
                    "score_contribution": effective_weight,
                    "recommended_action": action,
                }
            )

    return ModuleResult(
        score=min(score, 100),
        signals=signals,
        phrases=list(dict.fromkeys(phrases)),
        patterns=list(dict.fromkeys(patterns)),
    )
