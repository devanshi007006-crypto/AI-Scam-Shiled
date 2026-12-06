export const SCAM_GUIDES = [
  {
    id: 'phishing',
    title: 'Phishing Messages & Lookalike Links',
    badge: 'Most Common',
    color: 'cyan',
    summary:
      'Attackers impersonate banks, couriers, or tech companies via SMS, email, or WhatsApp to steal passwords, OTPs, and card details.',
    redFlags: [
      'Urgent threats like "account blocked within 24 hours" or "KYC pending".',
      'Lookalike domains (e.g., paypa1.com, sbi-kyc-verify.xyz) or shortened URLs.',
      'Generic greetings ("Dear Customer") and mismatched sender addresses.',
    ],
    prevention:
      'Never click login links inside SMS or emails. Open your bank’s official app or type the verified URL manually.',
  },
  {
    id: 'upi',
    title: 'UPI & Payment Fraud',
    badge: 'High Financial Risk',
    color: 'rose',
    summary:
      'Fraudsters trick victims into approving "Collect" requests, scanning QR codes to "receive" money, or installing remote-access apps.',
    redFlags: [
      'Being told to enter your UPI PIN or scan a QR code to receive a refund or prize.',
      'Requests to install AnyDesk, TeamViewer, or QuickSupport for "verification".',
      'Fake payment screenshots without verifying your actual bank balance.',
    ],
    prevention:
      'Remember the golden rule: UPI PIN is ONLY required to SEND money, never to receive it.',
  },
  {
    id: 'jobs',
    title: 'Fake Job Offers & Task Scams',
    badge: 'Trending',
    color: 'amber',
    summary:
      'Scammers promise high-paying remote jobs, internships, or YouTube/hotel rating tasks, then demand upfront registration or "task unlock" deposits.',
    redFlags: [
      'Asking for a "refundable registration fee", "laptop deposit", or "training fee".',
      'HR communication conducted solely over WhatsApp or Telegram using Gmail addresses.',
      'Guaranteed daily payouts (Rs. 2,000–10,000/day) with zero interview or experience.',
    ],
    prevention:
      'Legitimate employers never charge candidates to get hired. Always verify on the company’s official careers portal.',
  },
  {
    id: 'social_eng',
    title: 'Social Engineering & Impersonation',
    badge: 'Psychological',
    color: 'purple',
    summary:
      'Manipulating emotions—fear (police/customs arrest), greed (lottery), or urgency—to bypass your critical thinking.',
    redFlags: [
      'Commands to "keep this secret", "stay on the call", or "do not inform family".',
      'Threats of immediate legal action, SIM deactivation, or digital arrest.',
      'Claims of parcel seizures or tax refunds requiring immediate verification.',
    ],
    prevention:
      'Pause, hang up, and independently call the official helpline or discuss with a trusted family member.',
  },
];

export const REAL_WORLD_EXAMPLES = [
  {
    title: 'The "Digital Arrest" / Fake Police Call',
    tactic: 'Fear & Isolation',
    example:
      '"Your Aadhaar is linked to a parcel with illegal items. Stay on video call and do not tell anyone, or an arrest warrant will be issued."',
    reality:
      'Indian police and government agencies never conduct "digital arrests" or demand money over Skype/WhatsApp video calls.',
  },
  {
    title: 'The "Electricity Bill Disconnection" SMS',
    tactic: 'Urgency + Remote Access',
    example:
      '"Your electricity power will be disconnected tonight at 9:30 PM because your previous bill was not updated. Call 98XXXX immediately."',
    reality:
      'Utility providers send formal notices and never ask you to download an APK or AnyDesk to update a bill.',
  },
  {
    title: 'The "Prepaid Task" Telegram Trap',
    tactic: 'Reciprocity + Sunk Cost',
    example:
      'Scammers pay Rs. 150 for liking 3 videos to build trust, then ask you to deposit Rs. 5,000 into a "VIP merchant task" to unlock Rs. 8,000.',
    reality:
      'Once you deposit a larger amount, withdrawals are frozen under fake "tax" or "credit score" excuses.',
  },
];

export const SAFETY_QUIZ = [
  {
    id: 1,
    question:
      'A buyer on a marketplace sends you a QR code and says: "Scan this and enter your UPI PIN to receive the Rs. 5,000 payment." What should you do?',
    options: [
      'Scan it quickly before the QR code expires',
      'Refuse — you never enter a UPI PIN or scan a QR code to receive money',
      'Enter your PIN only if the buyer sounds polite',
    ],
    correctIndex: 1,
    explanation:
      'Scanning a QR code and entering your UPI PIN authorizes a DEBIT from your account, not a credit.',
  },
  {
    id: 2,
    question:
      'You receive an SMS: "Your bank KYC is suspended. Click http://hdfc-kyc-help.top to verify within 2 hours." What is the safest action?',
    options: [
      'Click the link and check if it looks like your bank’s logo',
      'Reply "STOP" to the SMS',
      'Ignore the link and check your KYC status directly inside your official bank app',
    ],
    correctIndex: 2,
    explanation:
      'The domain "hdfc-kyc-help.top" uses a suspicious .top TLD and is not the bank’s official domain. Always verify inside the official app.',
  },
  {
    id: 3,
    question:
      'An HR recruiter on WhatsApp offers a remote internship at a top tech firm, no interview needed, if you pay Rs. 999 for a "verification kit". Is this legitimate?',
    options: [
      'No — legitimate companies never charge candidates upfront registration or kit fees',
      'Yes, if they promise the fee is refundable',
      'Yes, if they send a PDF offer letter with the company logo',
    ],
    correctIndex: 0,
    explanation:
      'Fake offer letters are easy to forge. Upfront fees for jobs or internships are a universal red flag for advance-fee scams.',
  },
  {
    id: 4,
    question:
      'If you accidentally shared your OTP or lost money to a cyber scam in India, what should you do first?',
    options: [
      'Wait 48 hours to see if the transaction reverses',
      'Immediately call your bank AND dial 1930 / report at cybercrime.gov.in',
      'Uninstall your banking app',
    ],
    correctIndex: 1,
    explanation:
      'The "Golden Hour" matters. Reporting immediately to your bank and India’s National Cyber Crime Helpline (1930) helps freeze stolen funds before they are withdrawn.',
  },
];
