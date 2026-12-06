import re
from typing import Dict, List, Tuple
from .phishing import ModuleResult
from .preprocessor import PreprocessedText


# (pattern, weight, title, category, severity, why_it_matters)
SOCIAL_ENG_PATTERNS: List[Tuple[str, int, str, str, str, str]] = [
    (
        r"\b(?:within\s+(?:\d+\s*(?:hours?|hrs?|minutes?|mins?)|24\s*hours|today)|immediately|urgent(?:ly)?|act\s+now|last\s+chance|final\s+warning|expires?\s+(?:soon|today|in\s+\d+))\b",
        16,
        "Artificial Urgency & Time Pressure",
        "Psychological Manipulation",
        "medium",
        "Scammers create artificial deadlines to rush victims into acting before they can verify the claim.",
    ),
    (
        r"\b(?:legal\s+action|police\s+case|arrest\s+warrant|court\s+notice|cyber\s+cell\s+notice|penalty|fine\s+will\s+be\s+imposed)\b",
        24,
        "Fear & Intimidation Tactics",
        "Coercion / Authority Threat",
        "high",
        "Threatening arrest, legal action, or fines is a classic coercion tactic to force compliance or payments.",
    ),
    (
        r"\b(?:customer\s+(?:care|support|service)|helpdesk|technical\s+support|official\s+representative|fraud\s+department|security\s+team|rbi|income\s+tax\s+department|customs)\b",
        14,
        "Authority or Support Impersonation Claim",
        "Impersonation",
        "medium",
        "Attackers claim to be official support or government authorities to gain unearned trust.",
    ),
    (
        r"\b(?:keep\s+(?:this|it)\s+(?:confidential|secret)|do\s+not\s+(?:tell|inform)\s+anyone|stay\s+on\s+the\s+call|don't\s+hang\s+up)\b",
        26,
        "Isolation & Secrecy Instruction",
        "Social Engineering Control",
        "high",
        "Telling victims not to consult family, friends, or their bank is a major hallmark of active social engineering.",
    ),
    (
        r"\b(?:dear\s+(?:customer|user|sir/madam|beneficiary|winner)|valued\s+customer)\b",
        8,
        "Generic Impersonal Greeting",
        "Mass Phishing Indicator",
        "low",
        "Mass-sent scams often use generic greetings instead of your registered name, though some legitimate broadcasts do too.",
    ),
    (
        r"\b(?:you\s+have\s+been\s+selected\s+(?:as|for)\s+(?:a\s+)?(?:lucky|winner|prize|reward)|lucky\s+winner|chosen\s+exclusively\s+to\s+(?:win|claim))\b",
        15,
        "Exclusivity & Unsolicited Selection Hook",
        "Social Engineering Lure",
        "medium",
        "Unexplained selection as a 'lucky winner' or exclusive recipient is used to lower skepticism through excitement.",
    ),
]


def detect_social_engineering(prep: PreprocessedText) -> ModuleResult:
    """
    3. Social Engineering Detection Module
    Detects psychological manipulation: urgency, fear/coercion, authority impersonation,
    isolation tactics, and formatting pressure (excessive caps/exclamations/homoglyphs).
    """
    text = prep.lowercase_text
    score = 0
    signals: List[Dict] = []
    phrases: List[str] = []
    patterns: List[str] = []

    for idx, (regex, weight, title, category, severity, why) in enumerate(SOCIAL_ENG_PATTERNS):
        match = re.search(regex, text, re.IGNORECASE)
        if match:
            snippet = prep.normalized_text[match.start():match.end()]
            # Guard against false positive on genuine scheduled helpdesk/IT support appointments
            if idx == 2 and re.search(r"\b(?:scheduled|appointment|ticket\s*#|internal\s+helpdesk)\b", text) and not re.search(r"\b(?:otp|upi|pin|gift\s*card|urgent|immediately|virus|hacked|arrest|blocked|fee)\b", text):
                continue
            score += weight
            phrases.append(snippet)
            patterns.append(category)
            signals.append(
                {
                    "id": f"soceng_{idx}",
                    "title": title,
                    "category": category,
                    "severity": severity,
                    "evidence": snippet,
                    "why_it_matters": why,
                    "source_module": "Social Engineering Detection Module",
                    "score_contribution": weight,
                    "recommended_action": "Pause and verify independently before taking any action under time pressure.",
                }
            )

    # Contextual Combination 1: Authority / HR / Executive Impersonation + Gift Card / Code / Reimbursement
    has_authority_role = re.search(
        r"\b(?:hr\s*manager|human\s+resources|ceo|cfo|managing\s+director|director|boss|senior\s+manager|executive)\b",
        text,
    )
    has_gift_card = re.search(
        r"\b(?:gift\s*cards?|google\s*play\s*cards?|apple\s*cards?|steam\s*cards?|amazon\s*(?:gift\s*)?(?:card|voucher)s?|redemption\s*codes?|send\s+(?:me\s+)?the\s+codes?|scratch\s+(?:the\s+)?codes?)\b",
        text,
    )
    has_meeting_or_reimburse = re.search(
        r"\b(?:urgent\s+meeting|in\s+a\s+meeting|unavailable|cannot\s+talk|reimburs(?:e|ed|ement)|on\s+my\s+behalf|keep\s+this\s+between\s+us)\b",
        text,
    )
    if has_authority_role and has_gift_card and (has_meeting_or_reimburse or "code" in text):
        combo_weight = 44
        score += combo_weight
        evidence_parts = [has_authority_role.group(0), has_gift_card.group(0)]
        if has_meeting_or_reimburse:
            evidence_parts.append(has_meeting_or_reimburse.group(0))
        evidence_str = " + ".join(evidence_parts)
        phrases.extend(evidence_parts)
        patterns.append("Authority Impersonation & Gift Card Fraud")
        signals.append(
            {
                "id": "soceng_giftcard_impersonation",
                "title": "Executive / HR Impersonation & Gift Card Request",
                "category": "Impersonation & Gift Card Scam",
                "severity": "critical",
                "evidence": evidence_str,
                "why_it_matters": "Attackers impersonate HR managers or executives in 'urgent meetings' to pressure employees into buying gift cards and sending redemption codes.",
                "source_module": "Social Engineering Detection Module",
                "score_contribution": combo_weight,
                "recommended_action": "Verify the request directly via your colleague's known phone number or in person before purchasing anything.",
            }
        )

    # Contextual Combination 2: Unsolicited Tech Support + Urgent Repair / Device Access Code
    has_support_claim = re.search(
        r"\b(?:customer\s+(?:care|support|service)|tech(?:nical)?\s+support|helpdesk|microsoft\s+support|apple\s+support|fraud\s+department)\b",
        text,
    )
    has_device_threat = re.search(
        r"\b(?:virus|malware|infected|hacked|compromised|urgent\s+(?:technical\s+)?repair|device\s+access\s+code|remote\s+(?:control|access)|screen[- ]?shar)\b",
        text,
    )
    if has_support_claim and has_device_threat:
        tech_weight = 26
        score += tech_weight
        ev = f"{has_support_claim.group(0)} + {has_device_threat.group(0)}"
        phrases.append(has_device_threat.group(0))
        patterns.append("Tech Support & Remote Access Scam")
        signals.append(
            {
                "id": "soceng_tech_support",
                "title": "Unsolicited Tech Support & Remote Control Pressure",
                "category": "Tech Support Scam",
                "severity": "high",
                "evidence": ev,
                "why_it_matters": "Fake support agents claim urgent device/account issues to trick victims into granting remote control or sharing access codes.",
                "source_module": "Social Engineering Detection Module",
                "score_contribution": tech_weight,
                "recommended_action": "Hang up immediately and contact official support through a verified website or phone number.",
            }
        )

    if prep.has_obfuscated_unicode:
        score += 20
        patterns.append("Unicode Homoglyph / Zero-Width Obfuscation")
        signals.append(
            {
                "id": "soceng_unicode",
                "title": "Hidden or Mixed-Script Characters Detected",
                "category": "Text Obfuscation",
                "severity": "high",
                "evidence": "Zero-width or mixed-script characters present in message",
                "why_it_matters": "Scammers insert invisible characters or lookalike letters from other alphabets to evade spam filters.",
                "source_module": "Social Engineering Detection Module",
            }
        )

    if prep.exclamation_count >= 3 or (prep.caps_ratio >= 0.45 and prep.word_count >= 6):
        score += 8
        patterns.append("High-Pressure Formatting")
        signals.append(
            {
                "id": "soceng_formatting",
                "title": "Aggressive Formatting (Excessive Caps or Exclamations)",
                "category": "Psychological Pressure",
                "severity": "low",
                "evidence": f"{prep.exclamation_count} exclamation marks, {int(prep.caps_ratio * 100)}% uppercase",
                "why_it_matters": "High-pressure punctuation and all-caps text are often used to create panic or excitement.",
                "source_module": "Social Engineering Detection Module",
            }
        )

    return ModuleResult(
        score=min(score, 100),
        signals=signals,
        phrases=list(dict.fromkeys(phrases)),
        patterns=list(dict.fromkeys(patterns)),
    )
