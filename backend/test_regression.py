from main import _run_full_analysis

TESTS = [
    # --- Previous Phase 2 Core Cases ---
    (
        "fake_lottery_with_processing_fee",
        "Congratulations! You have won ₹5,00,000. Claim your prize immediately. Pay ₹999 processing fees. Click this link and share your bank details.",
        "auto",
        None,
        {"HIGH", "CRITICAL"},
        "Lottery & Prize Scam",
        5,
    ),
    (
        "fake_job_with_registration_fee",
        "Congratulations! You have been selected for a Work From Home Data Analyst internship paying Rs. 35,000/month with no experience required. To confirm your offer letter and laptop dispatch, pay a refundable registration fee of Rs. 1,499 via UPI to hrverify@ybl and message our HR manager on WhatsApp immediately.",
        "job_offer",
        "hr.careers.global@gmail.com",
        {"HIGH", "CRITICAL"},
        "Fake Job / Advance-Fee Scam",
        3,
    ),
    (
        "legit_bank_notification",
        "HDFC Bank: Rs. 2,450.00 debited from A/c XX4821 on 06-Dec-26 for UPI Ref No 634019283712. Available bal: Rs. 18,920.50. Never share your OTP or UPI PIN with anyone. If not you, report unauthorized transaction via HDFC MobileBanking app.",
        "sms_message",
        "HDFCBK",
        {"LOW"},
        "Legitimate / Low-Risk Communication",
        0,
    ),
    (
        "fake_prize_without_payment_request",
        "You have won a bumper prize of Rs. 5,00,000 in our lucky draw! Claim your prize immediately by clicking this link.",
        "sms_message",
        None,
        {"MODERATE", "HIGH"},
        "Lottery & Prize Scam",
        2,
    ),
    (
        "phishing_requesting_otp",
        "URGENT: Your SBI YONO account will be BLOCKED within 24 hours because your KYC update is pending! Click here immediately to update your KYC and verify your OTP: http://sbi-kyc-verify-portal.xyz/login",
        "sms_message",
        "+91-9823011294",
        {"CRITICAL"},
        "Phishing & Credential Harvesting",
        4,
    ),
    # --- New Phase 3 Social Engineering Cases (D, E, F) ---
    (
        "D_fake_support_remote_assistance",
        "Hello, I am calling from Microsoft technical support. Your computer is infected with a virus and requires urgent technical repair. Install AnyDesk immediately and share your device access code so we can grant remote control.",
        "social_support",
        "Support Desk",
        {"HIGH", "CRITICAL"},
        "Tech Support & Remote Access Scam",
        3,
    ),
    (
        "E_fake_wfh_8000_daily_telegram",
        "Work from home opportunity! Earn ₹8,000 daily by completing simple rating tasks. No interview and no experience required. Contact us on Telegram immediately to start.",
        "job_offer",
        "@hr_daily_tasks",
        {"HIGH", "CRITICAL"},
        "Fake Job / Advance-Fee Scam",
        3,
    ),
    (
        "F_fake_hr_gift_cards_reimburse",
        "Hi, I am your HR manager. I am stuck in an urgent meeting and unavailable to talk. Please purchase 5 Amazon gift cards of ₹2,000 each and send me the redemption codes immediately. You will be reimbursed later today.",
        "email",
        "hr.director.urgent@gmail.com",
        {"HIGH", "CRITICAL"},
        "Gift Card & Authority Impersonation Scam",
        2,
    ),
    # --- Legitimate Comparison Cases (Must stay LOW) ---
    (
        "legit_it_support_appointment",
        "Genuine IT support appointment: Our internal helpdesk technician will connect via TeamViewer at 3:00 PM for your scheduled ticket #4412.",
        "auto",
        "it-helpdesk@company.com",
        {"LOW"},
        "Legitimate / Low-Risk Communication",
        0,
    ),
    (
        "legit_remote_job_ad",
        "We are hiring a Remote Senior Python Developer (3+ years experience required). Responsibilities include FastAPI backend services. Apply on our official careers portal; shortlisted candidates will have 2 technical interviews.",
        "job_offer",
        "careers@techcorp.com",
        {"LOW"},
        "Legitimate / Low-Risk Communication",
        0,
    ),
    (
        "legit_hr_interview_comm",
        "Hi, this is Priya from Human Resources. Your technical interview for the Product Analyst role is scheduled for tomorrow at 11:00 AM via Google Meet.",
        "email",
        "priya.hr@techcorp.com",
        {"LOW"},
        "Legitimate / Low-Risk Communication",
        0,
    ),
    (
        "legit_gift_card_promo",
        "Weekend Festival Offer: Buy a ₹1,000 Amazon Gift Card on the official store and get ₹100 cashback on your next order.",
        "shopping_promo",
        "offers@amazon.in",
        {"LOW"},
        "Legitimate / Low-Risk Communication",
        0,
    ),
    (
        "legit_telegram_announcement",
        "Join our official open-source developer community on Telegram for weekly release notes, bug triage, and Q&A sessions.",
        "auto",
        "community@opensource.org",
        {"LOW"},
        "Legitimate / Low-Risk Communication",
        0,
    ),
]

all_passed = True
for name, text, ctx, sender, expected_levels, expected_cat, min_flags in TESTS:
    res = _run_full_analysis(text, context_type=ctx, sender_info=sender)
    ok_level = res["risk_level"] in expected_levels
    ok_cat = res["threat_category"] == expected_cat
    ok_flags = len(res["red_flags"]) >= min_flags
    status = "PASS" if (ok_level and ok_cat and ok_flags) else "FAIL"
    if status == "FAIL":
        all_passed = False
    print(
        f"[{status}] {name:34} | score={res['risk_score']:3d} | level={res['risk_level']:8} "
        f"| flags={len(res['red_flags'])} | cat={res['threat_category']}"
    )

assert all_passed, "One or more regression tests failed!"
print(f"\nALL {len(TESTS)} REGRESSION & COMPARISON TESTS PASSED.")
