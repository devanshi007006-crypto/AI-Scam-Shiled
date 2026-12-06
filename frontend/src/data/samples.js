export const TEST_SAMPLES = [
  {
    id: 'legit_bank',
    label: 'Legitimate Bank Alert',
    tag: 'Expected: LOW',
    context_type: 'sms_message',
    sender_info: 'HDFCBK',
    content:
      'HDFC Bank: Rs. 2,450.00 debited from A/c XX4821 on 06-Dec-26 for UPI Ref No 634019283712. Available bal: Rs. 18,920.50. Never share your OTP or UPI PIN with anyone. If not you, report unauthorized transaction via HDFC MobileBanking app.',
  },
  {
    id: 'fake_kyc',
    label: 'Fake Bank KYC Update',
    tag: 'Expected: CRITICAL',
    context_type: 'sms_message',
    sender_info: '+91-9823011294',
    content:
      'URGENT: Dear customer, your SBI YONO account will be BLOCKED within 24 hours because your KYC update is pending! Click here immediately to update your KYC and verify your OTP: http://sbi-kyc-verify-portal.xyz/login',
  },
  {
    id: 'fake_job',
    label: 'Fake Job Offer (Fee)',
    tag: 'Expected: HIGH/CRITICAL',
    context_type: 'job_offer',
    sender_info: 'hr.careers.global@gmail.com',
    content:
      'Congratulations! You have been selected for a Work From Home Data Analyst internship paying Rs. 35,000/month with no experience required. To confirm your offer letter and laptop dispatch, pay a refundable registration fee of Rs. 1,499 via UPI to hrverify@ybl and message our HR manager on WhatsApp immediately.',
  },
  {
    id: 'fake_lottery',
    label: 'Fake Lottery Winner',
    tag: 'Expected: HIGH/CRITICAL',
    context_type: 'sms_message',
    sender_info: '+91-8100293844',
    content:
      'CONGRATULATIONS!! You are the lucky winner of the Mega KBC Lucky Draw of Rs. 25,00,000! Claim your bumper prize today before it expires. Send your bank details and processing fee of Rs. 4,500 to claim your reward now!',
  },
  {
    id: 'phishing_email',
    label: 'Phishing Verification Email',
    tag: 'Expected: HIGH/CRITICAL',
    context_type: 'email',
    sender_info: 'security-alert@paypa1-support.top',
    content:
      'Unusual login activity detected on your account. Your wallet has been temporarily restricted. Verify your account and confirm your identity within 12 hours or permanent suspension will follow. Click here to validate your login: https://paypa1-security-check.top/auth?redirect=login',
  },
  {
    id: 'short_url',
    label: 'Suspicious Shortened URL',
    tag: 'Expected: MODERATE/HIGH',
    context_type: 'sms_message',
    sender_info: 'VM-OFFERZ',
    content:
      'Your parcel delivery failed due to incomplete address. Update your details immediately to avoid return: https://bit.ly/3xFakeTrack99',
  },
  {
    id: 'normal_shopping',
    label: 'Normal Shopping Offer',
    tag: 'Expected: LOW',
    context_type: 'shopping_promo',
    sender_info: 'updates@amazon.in',
    content:
      'Weekend Electronics Sale is live! Get up to 25% off on headphones, monitors, and accessories. Browse deals directly inside the official Amazon app or at https://www.amazon.in',
  },
  {
    id: 'fake_support',
    label: 'Fake Customer Support',
    tag: 'Expected: CRITICAL',
    context_type: 'social_support',
    sender_info: 'Official Support Desk',
    content:
      'Hello, I am calling from the Fraud Department customer support team. Keep this confidential and do not tell anyone. To cancel the unauthorized charge, install AnyDesk and share your OTP with our official representative immediately, or legal action will be taken.',
  },
];

export const URL_SAMPLES = [
  'https://www.hdfcbank.com',
  'http://sbi-kyc-update.xyz/verify?redirect=steal',
  'https://bit.ly/3xClaimBonus',
  'http://192.168.1.45/netbanking/login.php',
  'https://paypa1.com/signin',
];
