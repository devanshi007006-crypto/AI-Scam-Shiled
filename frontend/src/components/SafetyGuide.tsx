import React, { useState } from 'react';
import { BookOpen, CheckCircle2, XCircle, ShieldAlert, Award, RotateCcw, LifeBuoy, PhoneCall } from 'lucide-react';
import { REAL_WORLD_EXAMPLES, SAFETY_QUIZ } from '../data/education';

const SAFETY_TOPICS = [
  {
    id: 'upi',
    title: '1. UPI Fraud Prevention',
    badge: 'Payment Safety',
    summary: 'Scammers abuse QR codes, UPI Collect requests, and fake payment screenshots to drain accounts.',
    tips: [
      'Never scan a QR code or enter your UPI PIN to RECEIVE money.',
      'Always verify incoming credits in your actual bank balance, not via screenshots.',
      'Decline unknown UPI Collect requests immediately.',
    ],
  },
  {
    id: 'otp',
    title: '2. OTP & Banking Scams',
    badge: 'Credential Safety',
    summary: 'Fraudsters pose as bank officers claiming KYC expiry or account suspension to harvest OTPs and PINs.',
    tips: [
      'Banks never ask for your OTP, CVV, MPIN, or netbanking password.',
      'Verify KYC or card alerts only inside your official banking app.',
      'Call the helpline number printed on the back of your card if unsure.',
    ],
  },
  {
    id: 'jobs',
    title: '3. Fake Job & Internship Offers',
    badge: 'Employment',
    summary: 'Fake recruiters promise high pay with no interview, then demand registration, kit, or task deposits.',
    tips: [
      'Never pay registration, training, or refundable laptop deposits for a job.',
      'Be wary of HR interviews conducted exclusively on Telegram or WhatsApp.',
      'Confirm openings on the company’s official careers website.',
    ],
  },
  {
    id: 'lottery',
    title: '4. Lottery & Prize Scams',
    badge: 'Advance-Fee',
    summary: 'Unsolicited prize messages demand processing fees, taxes, or bank details to release fake winnings.',
    tips: [
      'You cannot win a lottery or lucky draw you never entered.',
      'Never transfer money or share bank account details to claim a reward.',
      'Block the sender and ignore follow-up calls.',
    ],
  },
  {
    id: 'phishing',
    title: '5. Phishing Links & Lookalike Sites',
    badge: 'URL Safety',
    summary: 'Attackers use shortened URLs and lookalike domains (e.g., paypa1.com, .xyz) to steal logins.',
    tips: [
      'Inspect the base domain carefully before entering any credentials.',
      'Remember that HTTPS only encrypts traffic—scam sites also use HTTPS.',
      'Type official banking and shopping URLs manually instead of clicking SMS links.',
    ],
  },
  {
    id: 'remote',
    title: '6. Remote-Access Scams',
    badge: 'Device Control',
    summary: 'Fake support agents ask you to install AnyDesk, TeamViewer, or QuickSupport to hijack your screen.',
    tips: [
      'Never install remote-access software or share 9-digit access codes with unverified callers.',
      'Hang up immediately if a caller claims your device has a virus or needs urgent repair.',
      'Use only official IT or vendor support channels.',
    ],
  },
  {
    id: 'social',
    title: '7. Social Engineering Tactics',
    badge: 'Psychology',
    summary: 'Scammers manufacture urgency, fear ("digital arrest"), or authority ("HR manager in a meeting") to rush decisions.',
    tips: [
      'Pause whenever a message demands secrecy ("do not tell anyone") or immediate action.',
      'Verify executive/HR gift-card or transfer requests via a known phone number.',
      'Indian police and agencies never conduct "digital arrests" over video calls.',
    ],
  },
];

const INCIDENT_PROTOCOLS = [
  {
    title: '8. What to Do After Clicking a Suspicious Link',
    steps: [
      'Disconnect from Wi-Fi/mobile data immediately if an unknown APK or file starts downloading.',
      'Do NOT enter any passwords, OTPs, or card details on the opened page.',
      'If you entered a password, change it immediately from a clean device and enable 2FA.',
      'Run a device security scan and uninstall any unfamiliar or remote-access apps.',
    ],
  },
  {
    title: '9. What to Do After Sharing Financial Information',
    steps: [
      'Call your bank’s official fraud helpline immediately to freeze your account, card, or UPI.',
      'In India, dial 1930 (National Cyber Crime Helpline) immediately during the Golden Hour.',
      'File a formal cybercrime complaint at https://cybercrime.gov.in with transaction IDs and screenshots.',
      'Report scam SMS/calls in India via Chakshu at https://sancharsaathi.gov.in.',
    ],
  },
];

export default function SafetyGuide() {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const score = SAFETY_QUIZ.reduce((acc, q) => {
    return acc + (answers[q.id] === q.correctIndex ? 1 : 0);
  }, 0);

  const handleSelect = (qId: number, optIdx: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  };

  return (
    <div className="space-y-6">
      {/* 7 Core Safety Guides */}
      <div className="rounded-xl border border-[#303030] bg-[#181818] p-6">
        <h2 className="flex items-center gap-2 text-xl font-bold text-[#F5F5F5]">
          <BookOpen className="h-5 w-5 text-[#E32636]" />
          Digital Safety Center
        </h2>
        <p className="mt-1 text-xs text-[#AEB4BE]">
          Organized prevention guides across all major digital scam categories, incident response steps, and India reporting channels.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {SAFETY_TOPICS.map((topic) => (
            <div key={topic.id} className="rounded-xl border border-[#303030] bg-[#111111] p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#F5F5F5]">{topic.title}</h3>
                <span className="rounded-full bg-[#222222] px-2.5 py-0.5 text-[10px] font-semibold text-[#E32636] ring-1 ring-[#E32636]/40">
                  {topic.badge}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#AEB4BE]">{topic.summary}</p>
              <ul className="mt-3 list-disc space-y-1 pl-4 text-xs text-[#C0C0C0]">
                {topic.tips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Incident Response + India Reporting */}
      <div className="rounded-xl border border-[#E32636]/45 bg-[#181818] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 text-base font-bold text-[#F5F5F5]">
            <LifeBuoy className="h-4 w-4 text-[#E32636]" />
            Incident Response & India Cybercrime Reporting
          </h3>
          <div className="flex items-center gap-2 rounded-lg border border-[#E32636]/40 bg-[#111111] px-3 py-1.5 text-xs text-[#F5F5F5]">
            <PhoneCall className="h-3.5 w-3.5 text-[#E32636]" />
            <span>Helpline: <strong>1930</strong> | cybercrime.gov.in</span>
          </div>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {INCIDENT_PROTOCOLS.map((proto) => (
            <div key={proto.title} className="rounded-xl border border-[#303030] bg-[#111111] p-5">
              <h4 className="text-sm font-semibold text-[#F5F5F5]">{proto.title}</h4>
              <ol className="mt-3 list-decimal space-y-1.5 pl-4 text-xs text-[#AEB4BE]">
                {proto.steps.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>

      {/* Real-world scam case studies */}
      <div className="rounded-xl border border-[#303030] bg-[#181818] p-6">
        <h3 className="flex items-center gap-2 text-base font-bold text-[#F5F5F5]">
          <ShieldAlert className="h-4 w-4 text-[#E32636]" />
          Real-World Educational Case Studies
        </h3>
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          {REAL_WORLD_EXAMPLES.map((ex, i) => (
            <div key={i} className="space-y-2 rounded-xl border border-[#303030] bg-[#111111] p-4">
              <h4 className="text-sm font-semibold text-[#F5F5F5]">{ex.title}</h4>
              <span className="inline-block rounded bg-[#222222] px-2 py-0.5 text-[10px] font-semibold text-[#E32636] ring-1 ring-[#303030]">
                Tactic: {ex.tactic}
              </span>
              <p className="rounded-lg bg-[#181818] p-2.5 text-xs italic text-[#AEB4BE]">{ex.example}</p>
              <p className="text-xs text-[#AEB4BE]">
                <strong className="text-[#F5F5F5]">Reality: </strong>
                {ex.reality}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Awareness Quiz */}
      <div className="rounded-xl border border-[#303030] bg-[#181818] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-[#F5F5F5]">
              <Award className="h-5 w-5 text-[#E32636]" />
              Interactive Cybersecurity Quiz
            </h3>
            <p className="text-xs text-[#AEB4BE]">Test your ability to spot social engineering and digital fraud.</p>
          </div>
          {submitted && (
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-[#222222] px-3 py-1 text-xs font-bold text-[#F5F5F5] ring-1 ring-[#E32636]/50">
                Score: {score} / {SAFETY_QUIZ.length}
              </span>
              <button
                onClick={() => {
                  setAnswers({});
                  setSubmitted(false);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#AEB4BE]/40 bg-[#222222] px-2.5 py-1 text-xs text-[#F5F5F5] hover:bg-[#303030]"
              >
                <RotateCcw className="h-3 w-3" />
                Retry
              </button>
            </div>
          )}
        </div>

        <div className="mt-5 space-y-5">
          {SAFETY_QUIZ.map((q, qIdx) => (
            <div key={q.id} className="rounded-xl border border-[#303030] bg-[#111111] p-4">
              <p className="text-sm font-semibold text-[#F5F5F5]">
                {qIdx + 1}. {q.question}
              </p>
              <div className="mt-3 space-y-2">
                {q.options.map((opt, idx) => {
                  const isSelected = answers[q.id] === idx;
                  const isCorrect = idx === q.correctIndex;
                  let cls = 'border-[#303030] bg-[#181818] text-[#AEB4BE] hover:border-[#777777]';
                  if (submitted) {
                    if (isCorrect) cls = 'border-[#C0C0C0] bg-[#222222] text-[#F5F5F5]';
                    else if (isSelected && !isCorrect) cls = 'border-[#E32636] bg-[#B51225]/20 text-[#F5F5F5]';
                  } else if (isSelected) {
                    cls = 'border-[#E32636] bg-[#222222] text-[#F5F5F5]';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelect(q.id, idx)}
                      className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-xs transition ${cls}`}
                    >
                      <span>{opt}</span>
                      {submitted && isCorrect && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C0C0C0]" />}
                      {submitted && isSelected && !isCorrect && (
                        <XCircle className="h-4 w-4 shrink-0 text-[#E32636]" />
                      )}
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <p className="mt-2.5 text-xs text-[#AEB4BE]">
                  <strong className="text-[#F5F5F5]">Explanation: </strong>
                  {q.explanation}
                </p>
              )}
            </div>
          ))}
        </div>

        {!submitted && (
          <div className="mt-5 flex justify-end">
            <button
              onClick={() => setSubmitted(true)}
              disabled={Object.keys(answers).length < SAFETY_QUIZ.length}
              className="rounded-lg bg-[#E32636] px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-[#E32636]/20 transition hover:bg-[#B51225] disabled:opacity-50"
            >
              Submit Quiz Answers
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
