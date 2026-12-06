from typing import Dict, List


def generate_recommendations(
    risk_level: str,
    threat_category: str,
    red_flags: List[Dict],
    has_urls: bool,
) -> List[Dict]:
    """
    8. Safety Recommendation Engine
    Generates threat-specific, actionable next steps tailored to the detected scam category.
    """
    recs: List[Dict] = []
    cat_lower = threat_category.lower()

    if risk_level == "LOW":
        recs.append({
            "priority": "precaution",
            "action": "Verify via official channels if action is requested",
            "reason": "Even low-risk messages should be double-checked inside your official banking, shopping, or employer app rather than replying directly.",
        })
        if has_urls:
            recs.append({
                "priority": "precaution",
                "action": "Confirm the domain spelling before logging in",
                "reason": "Always ensure you are on the exact official domain before entering any credentials.",
            })
        return recs

    if has_urls:
        recs.append({
            "priority": "immediate",
            "action": "Do NOT click any links or download attachments in this message",
            "reason": "Phishing links often lead to credential-harvesting clones or malware downloads.",
        })

    if "gift card" in cat_lower:
        recs.extend([
            {
                "priority": "immediate",
                "action": "Do NOT purchase gift cards or send redemption codes",
                "reason": "Legitimate HR managers, executives, and colleagues never ask you to buy gift cards or send codes for urgent meetings or reimbursement.",
            },
            {
                "priority": "important",
                "action": "Verify the sender through an independent, known phone number or in person",
                "reason": "Impersonators spoof display names or create lookalike accounts to bypass normal approval channels.",
            },
        ])
    elif "tech support" in cat_lower or "remote access" in cat_lower:
        recs.extend([
            {
                "priority": "immediate",
                "action": "Disconnect immediately and do NOT install remote-access apps or share device access codes",
                "reason": "Remote control tools give scammers full access to your files, banking sessions, and OTPs.",
            },
            {
                "priority": "important",
                "action": "Contact official support only through the company's verified website or app",
                "reason": "Unsolicited calls or pop-ups claiming urgent device repairs are social engineering traps.",
            },
        ])
    elif "lottery" in cat_lower or "prize" in cat_lower:
        recs.extend([
            {
                "priority": "immediate",
                "action": "Do NOT pay any processing fee, tax, or clearance charge to claim a prize",
                "reason": "Legitimate lotteries and contests never require winners to pay upfront fees before releasing rewards.",
            },
            {
                "priority": "immediate",
                "action": "Do NOT share bank account numbers, IFSC codes, or ID documents to claim winnings",
                "reason": "Scammers collect bank details and IDs under the pretext of prize verification to commit financial fraud.",
            },
            {
                "priority": "important",
                "action": "Ignore and block the sender—unsolicited prize claims are fraudulent",
                "reason": "You cannot win a lottery or lucky draw you never officially entered.",
            },
        ])
    elif "job" in cat_lower:
        recs.extend([
            {
                "priority": "immediate",
                "action": "Do NOT pay any registration, training, or security deposit fee",
                "reason": "Genuine employers never charge candidates money for interviews, onboarding, or equipment deposits.",
            },
            {
                "priority": "important",
                "action": "Verify the recruiter's email domain and official careers page",
                "reason": "Cross-check the job posting on the company's official website and avoid HR contacts operating only on WhatsApp/Telegram.",
            },
        ])
    elif "upi" in cat_lower or "banking" in cat_lower or "phishing" in cat_lower:
        recs.extend([
            {
                "priority": "immediate",
                "action": "Never share OTPs, UPI PINs, CVV, or netbanking passwords",
                "reason": "Banks and payment providers never ask for secret codes to 'verify KYC' or 'unblock' accounts.",
            },
            {
                "priority": "important",
                "action": "Check your account using your bank's official app or helpline",
                "reason": "Call the official number on the back of your debit/credit card to confirm whether any alert is genuine.",
            },
            {
                "priority": "immediate",
                "action": "If you already shared details or lost money, contact your bank and report immediately",
                "reason": "In India, call the National Cyber Crime Helpline 1930 or file a report at https://cybercrime.gov.in immediately to freeze fraudulent transfers.",
            },
        ])
    elif "investment" in cat_lower or "task" in cat_lower or "advance-fee" in cat_lower:
        recs.extend([
            {
                "priority": "immediate",
                "action": "Do NOT send starter deposits, unlock fees, or prepaid task transfers",
                "reason": "Guaranteed daily-return schemes and prepaid task groups are fraudulent.",
            },
            {
                "priority": "important",
                "action": "Block the sender and exit any associated Telegram/WhatsApp groups",
                "reason": "Task and investment scam groups use fake testimonials to pressure victims into larger deposits.",
            },
        ])
    elif "shopping" in cat_lower:
        recs.extend([
            {
                "priority": "immediate",
                "action": "Avoid entering card or UPI details on unverified deal pages",
                "reason": "Extreme discounts (80–95% off) are commonly used to harvest payment details or deliver counterfeit/no goods.",
            },
            {
                "priority": "important",
                "action": "Search for the product directly on the official brand store",
                "reason": "Type the known store URL manually rather than following promotional links.",
            },
        ])
    else:
        recs.extend([
            {
                "priority": "immediate",
                "action": "Stop engaging and do not share personal, ID, or financial details",
                "reason": "Social engineering relies on keeping you talking and rushing your judgment.",
            },
            {
                "priority": "important",
                "action": "Verify independently through an official website or trusted contact",
                "reason": "Never use phone numbers or links provided inside the suspicious message itself.",
            },
        ])

    # Remote access warning if triggered
    if any("remote" in rf.get("category", "").lower() for rf in red_flags):
        recs.insert(0, {
            "priority": "immediate",
            "action": "Do NOT install AnyDesk, TeamViewer, or any screen-sharing app",
            "reason": "Remote access gives scammers live control of your phone or computer to read OTPs and authorize transfers.",
        })

    return recs
