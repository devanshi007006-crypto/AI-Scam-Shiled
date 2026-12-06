import re
from dataclasses import dataclass, field
from typing import Dict, List, Tuple
from .preprocessor import PreprocessedText


@dataclass
class ModuleResult:
    score: int
    signals: List[Dict] = field(default_factory=list)
    phrases: List[str] = field(default_factory=list)
    patterns: List[str] = field(default_factory=list)


# (pattern, weight, title, category, severity, why_it_matters, recommended_action)
PHISHING_PATTERNS: List[Tuple[str, int, str, str, str, str, str]] = [
    (
        r"\b(?:kyc\s*(?:update|pending|expired|suspended|verification|blocked|re-?verification)|update\s+your\s+kyc|complete\s+kyc)\b",
        28,
        "Fake KYC Update / Suspension Lure",
        "Banking / KYC Phishing",
        "high",
        "Banks and regulated financial institutions do not ask customers to update KYC via random SMS links or unverified forms.",
        "Check your KYC status directly inside your bank's official app or branch.",
    ),
    (
        r"\b(?:share|send|enter|provide|verify|confirm|tell|give|submit)\b.{0,40}\b(?:otp|one[- ]time\s+password|upi\s*pin|mpin|cvv|atm\s*pin|netbanking\s*password|password|pin\s*number|card\s*(?:number|details)|debit\s*card|credit\s*card)\b",
        38,
        "Direct Request for OTP, PIN, Card, or Credentials",
        "Credential / OTP Harvesting",
        "critical",
        "Legitimate banks, payment apps, and support teams NEVER ask for your OTP, UPI PIN, CVV, card details, or password.",
        "Never share OTPs, PINs, CVVs, or passwords with anyone.",
    ),
    (
        r"\b(?:share|send|provide|enter|submit|give|update)\b.{0,35}\b(?:bank\s*(?:account)?\s*details|account\s*number|a/c\s*number|ifsc\s*code|bank\s*info)\b",
        28,
        "Unsolicited Request for Bank Account Details",
        "Financial Information Harvesting",
        "high",
        "Sharing bank account numbers or IFSC codes in response to unsolicited messages exposes you to unauthorized debits, mule-account fraud, or targeted follow-up scams.",
        "Do not share bank details via unverified messages or links.",
    ),
    (
        r"\b(?:account|card|wallet|upi|netbanking|sim)\b.{0,30}\b(?:blocked|suspended|deactivated|frozen|restricted|closed|terminated|on\s+hold)\b",
        22,
        "Account Suspension / Deactivation Threat",
        "Account Takeover Phishing",
        "high",
        "Scammers fabricate sudden account freezes to trigger panic so victims click malicious verification links without checking.",
        "Verify your account status only via the official app or card-back helpline.",
    ),
    (
        r"\b(?:verify\s+your\s+account|confirm\s+your\s+identity|validate\s+your\s+(?:details|credentials|login)|unusual\s+(?:login|activity|sign[- ]in)\s+detected)\b",
        18,
        "Account Verification / Unusual Activity Lure",
        "Credential Phishing",
        "medium",
        "Attackers mimic security alerts to trick users into entering login credentials on a lookalike page.",
        "Log in manually via the official website instead of using message links.",
    ),
    (
        r"\b(?:pan\s*(?:card)?\s*(?:update|link|blocked)|aadhaar\s*(?:update|link|suspended)|income\s*tax\s*refund)\b",
        22,
        "Government / Tax / ID Verification Lure",
        "Government Impersonation Phishing",
        "high",
        "Fraudsters impersonate tax or identity authorities to harvest personal IDs and banking details.",
        "Check official government portals (.gov.in) directly for any tax or ID notices.",
    ),
    (
        r"\b(?:click\s+(?:here|below|the\s+link|this\s+link)|tap\s+(?:here|this\s+link|the\s+link)|open\s+(?:the|this)\s+(?:link|attachment))\b",
        16,
        "Suspicious Call-to-Action Link Prompt",
        "Phishing Call-to-Action",
        "medium",
        "Scammers urge recipients to 'click this link' or 'tap here' to bypass careful inspection of the destination domain.",
        "Do not click the link; navigate to the official app or website manually.",
    ),
    (
        r"\b(?:anydesk|teamviewer|quicksupport|rustdesk|screen[- ]?shar(?:e|ing)|remote\s+(?:access|assistance|control|desktop))\b",
        32,
        "Remote Access / Screen-Sharing Control Request",
        "Remote Access Fraud",
        "critical",
        "Scammers ask victims to install remote-access apps or grant screen-sharing control to steal OTPs, banking sessions, or device access codes.",
        "Never install remote-access tools or share device access codes with an unverified caller.",
    ),
    (
        r"\b(?:scan\s+(?:this|the)\s+qr\s*code|enter\s+(?:your\s+)?upi\s*pin\s+to\s+receive|approve\s+(?:the\s+)?collect\s+request)\b",
        35,
        "UPI Collect / QR Code Receive-Money Trap",
        "UPI Payment Fraud",
        "critical",
        "You NEVER need to enter a UPI PIN or scan a QR code to receive money—doing so authorizes money leaving your account.",
        "Decline any QR scan or UPI PIN prompt when you are supposed to receive money.",
    ),
]

LEGIT_BANK_INDICATORS = [
    r"\b(?:never\s+share\s+(?:your\s+)?otp|do\s+not\s+share\s+otp|if\s+not\s+you|report\s+unauthorized)\b",
    r"\b(?:a/c\s*(?:no\.?|ending|xx+\d+)|acct\s*xx+\d+|credited\s+with|debited\s+for|available\s+bal(?:ance)?)\b",
    r"\b(?:ref\s*(?:no|id)[:.\s]+[a-z0-9]{6,}|utr\s*(?:no)?[:.\s]+[a-z0-9]{8,})\b",
]


def detect_phishing(prep: PreprocessedText, context_type: str = "auto") -> ModuleResult:
    """
    2. Phishing Detection Module
    Identifies credential harvesting, OTP/UPI PIN requests, KYC lures, remote-access traps,
    and distinguishes legitimate transactional bank alerts that explicitly warn against sharing OTPs.
    """
    text = prep.lowercase_text
    score = 0
    signals: List[Dict] = []
    phrases: List[str] = []
    patterns: List[str] = []

    for idx, (regex, weight, title, category, severity, why, action) in enumerate(PHISHING_PATTERNS):
        match = re.search(regex, text, re.IGNORECASE)
        if match:
            snippet = prep.normalized_text[match.start():match.end()]
            # Guard against false positive when a legitimate bank message says "Never share your OTP"
            if idx == 1:
                window_start = max(0, match.start() - 25)
                prefix = text[window_start:match.start() + 15]
                if re.search(r"\b(?:never|do\s+not|don't|not\s+to)\s+share\b", prefix):
                    continue

            # Guard against false positive on genuine scheduled IT support appointments
            if idx == 7:
                has_suspicious_context = bool(
                    re.search(
                        r"\b(?:install|download|grant|access\s+code|session\s+code|otp|upi|pin|virus|malware|hacked|compromised|unauthorized|urgent|immediately|refund|kyc|blocked|fraud\s+department)\b",
                        text,
                    )
                )
                is_scheduled_ticket = bool(
                    re.search(r"\b(?:scheduled|appointment|ticket\s*#|internal\s+helpdesk)\b", text)
                )
                if is_scheduled_ticket and not has_suspicious_context:
                    continue
                if not has_suspicious_context:
                    continue

            score += weight
            phrases.append(snippet)
            patterns.append(category)
            signals.append(
                {
                    "id": f"phish_{idx}",
                    "title": title,
                    "category": category,
                    "severity": severity,
                    "evidence": snippet,
                    "why_it_matters": why,
                    "source_module": "Phishing Detection Module",
                    "score_contribution": weight,
                    "recommended_action": action,
                }
            )

    # Check for UPI IDs combined with payment/verification requests
    if prep.upi_ids and re.search(r"\b(?:pay|send|transfer|fee|deposit|verify|refund)\b", text):
        score += 14
        phrases.extend(prep.upi_ids)
        patterns.append("Suspicious UPI Payment Request")
        signals.append(
            {
                "id": "phish_upi_id",
                "title": "Unverified UPI Handle Payment Request",
                "category": "UPI Payment Fraud",
                "severity": "medium",
                "evidence": ", ".join(prep.upi_ids),
                "why_it_matters": "Scammers use personal or mule UPI handles to collect fake fees or trick users into sending money.",
                "source_module": "Phishing Detection Module",
            }
        )

    # Check legitimate transactional indicators to reduce false positives
    legit_hits = sum(1 for pat in LEGIT_BANK_INDICATORS if re.search(pat, text, re.IGNORECASE))
    if legit_hits >= 1 and score == 0:
        # Clean transactional alert with zero phishing signals
        score = 0
    elif legit_hits >= 2 and score > 0 and not prep.urls:
        # e.g. a real alert that mentions "account" and "blocked" in a safety warning
        score = max(0, score - 15)

    return ModuleResult(
        score=min(score, 100),
        signals=signals,
        phrases=list(dict.fromkeys(phrases)),
        patterns=list(dict.fromkeys(patterns)),
    )
