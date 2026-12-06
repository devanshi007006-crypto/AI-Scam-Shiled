import React from 'react';
import { Radar, ShieldAlert, AlertTriangle, Info, ShieldCheck } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import type { DashboardStats } from '../types/scam';
import { EmptyState } from './ui/StatusStates';

const INTELLIGENCE_PATTERNS = [
  {
    category: 'Phishing & Impersonation Patterns',
    severity: 'CRITICAL',
    tactics: [
      'Fake bank KYC suspension SMS or urgent account verification emails',
      'Lookalike domains (e.g., paypa1-support.top, sbi-kyc-update.xyz) and URL shorteners',
      'Display-name spoofing paired with free Gmail/Outlook sender addresses',
    ],
    warningSigns: 'Urgent 24-hour deadlines, unverified links, and requests for OTP, CVV, or netbanking passwords.',
    prevention: 'Never click login links in SMS or emails; open your official bank app directly.',
    example: '"URGENT: Your bank KYC is pending and your account will be blocked in 24 hours. Click http://sbi-kyc.xyz and verify OTP."',
  },
  {
    category: 'Fake Job & Task Scams',
    severity: 'HIGH',
    tactics: [
      'Promises of ₹5,000–₹10,000 daily income for liking videos or rating hotels/products',
      'No interview or experience required, routed exclusively via Telegram or WhatsApp',
      'Requests for registration, laptop, or prepaid task-unlock deposits',
    ],
    warningSigns: 'Upfront fee requests, Telegram-only HR contacts, and guaranteed daily payouts.',
    prevention: 'Legitimate employers never charge candidates fees or conduct onboarding solely on Telegram.',
    example: '"Earn ₹8,000 daily from home by rating products. No interview required. Message our HR manager on Telegram."',
  },
  {
    category: 'Lottery & Advance-Fee Scams',
    severity: 'CRITICAL',
    tactics: [
      'Unsolicited jackpot, KBC, or festival lucky-draw winning notifications',
      'Demanding processing fees, tax clearance, or bank details to release winnings',
    ],
    warningSigns: 'Being asked to pay money or share bank account/IFSC details to claim an unexpected prize.',
    prevention: 'You cannot win a contest you never entered; never pay to receive a prize.',
    example: '"Congratulations! You have won ₹5,00,000. Pay ₹999 processing fees and share your bank details to claim immediately."',
  },
  {
    category: 'Remote-Access & Tech Support Scams',
    severity: 'HIGH',
    tactics: [
      'Unsolicited calls or pop-ups claiming your device is hacked or infected',
      'Pressuring victims to install AnyDesk, TeamViewer, or QuickSupport and share access codes',
    ],
    warningSigns: 'Urgent repair claims, remote-control requests, and asking you to keep the call secret.',
    prevention: 'Never install remote-access tools or share device access codes with unsolicited callers.',
    example: '"I am calling from technical support. Your PC has a virus—install AnyDesk immediately and share your 9-digit access code."',
  },
  {
    category: 'UPI & Payment-Related Scams',
    severity: 'CRITICAL',
    tactics: [
      'QR code "receive money" traps on marketplace listings',
      'Fake UPI Collect requests disguised as refunds or cashback',
      'Forged payment confirmation screenshots without actual bank credit',
    ],
    warningSigns: 'Being told to scan a QR code or enter your UPI PIN to receive money.',
    prevention: 'A UPI PIN is ONLY needed to debit money—never to receive funds.',
    example: '"Scan this QR code and enter your UPI PIN to receive your ₹5,000 buyer refund."',
  },
  {
    category: 'Executive / HR Gift Card Impersonation',
    severity: 'HIGH',
    tactics: [
      'Impersonating an HR manager, CEO, or director stuck in an "urgent meeting"',
      'Requesting urgent gift card purchases and redemption codes with promised reimbursement',
    ],
    warningSigns: 'Authority figure unavailable to talk, urgency, and requests for Amazon/Apple/Google Play codes.',
    prevention: 'Always verify unusual purchase requests via a known phone number or in person.',
    example: '"I am your HR manager in an urgent meeting. Buy 5 Amazon gift cards and send me the codes; I will reimburse you today."',
  },
];

export default function ScamIntelligence({ stats }: { stats: DashboardStats | null }) {
  const catDist = stats?.category_distribution ?? [];

  return (
    <div className="space-y-6">
      {/* Local SQLite Analytics */}
      <div className="rounded-xl border border-[#303030] bg-[#181818] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold text-[#F5F5F5]">
              <Radar className="h-5 w-5 text-[#E32636]" />
              Scam Intelligence & Threat Patterns
            </h2>
            <p className="mt-1 text-xs text-[#AEB4BE]">
              Reference catalog of common scam patterns paired with your local SQLite analysis history counts.
            </p>
          </div>
          <span className="rounded-full border border-[#303030] bg-[#222222] px-3 py-1 text-[11px] font-medium text-[#C0C0C0]">
            Local History Records: {stats?.total_analyses ?? 0}
          </span>
        </div>

        <div className="mt-5 rounded-xl border border-[#303030] bg-[#111111] p-5">
          <h3 className="text-sm font-semibold text-[#F5F5F5]">
            Detected Categories in Your Local History
          </h3>
          <p className="text-xs text-[#777777]">
            Computed strictly from your own submitted analyses stored in SQLite (no external live threat feeds).
          </p>
          {catDist.length > 0 ? (
            <div className="mt-4 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={catDist} margin={{ top: 10, right: 20, left: -15, bottom: 10 }}>
                  <XAxis dataKey="category" stroke="#AEB4BE" fontSize={10} />
                  <YAxis allowDecimals={false} stroke="#777777" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#181818',
                      borderColor: '#303030',
                      borderRadius: '0.5rem',
                      fontSize: '12px',
                      color: '#F5F5F5',
                    }}
                  />
                  <Bar dataKey="count" fill="#E32636" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="mt-4">
              <EmptyState
                title="No Local Analyses Recorded Yet"
                description="Analyze messages, emails, or URLs to visualize category counts from your local history."
              />
            </div>
          )}
        </div>
      </div>

      {/* Threat Pattern Reference */}
      <div className="rounded-xl border border-[#303030] bg-[#181818] p-6">
        <div className="flex items-start gap-2 rounded-lg border border-[#303030] bg-[#111111] p-3.5 text-xs text-[#AEB4BE]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#C0C0C0]" />
          <span>
            <strong className="text-[#F5F5F5]">Educational Reference Notice:</strong> The profiles and examples
            below are curated educational scam patterns for user awareness—they do not represent live external
            threat-intelligence feeds.
          </span>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {INTELLIGENCE_PATTERNS.map((item) => (
            <div key={item.category} className="space-y-3 rounded-xl border border-[#303030] bg-[#111111] p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-sm font-bold text-[#F5F5F5]">
                  <ShieldAlert className="h-4 w-4 text-[#E32636]" />
                  {item.category}
                </h3>
                <span className="rounded border border-[#E32636]/50 bg-[#B51225]/20 px-2 py-0.5 text-[10px] font-bold text-[#F5F5F5]">
                  {item.severity}
                </span>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
                  Common Tactics
                </p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-[#AEB4BE]">
                  {item.tactics.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg border border-[#303030] bg-[#181818] p-3 text-xs text-[#AEB4BE]">
                <span className="inline-flex items-center gap-1 font-semibold text-[#E32636]">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Warning Signs:{' '}
                </span>
                {item.warningSigns}
              </div>

              <div className="rounded-lg border border-[#303030] bg-[#181818] p-3 text-xs text-[#AEB4BE]">
                <span className="inline-flex items-center gap-1 font-semibold text-[#F5F5F5]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#C0C0C0]" />
                  Prevention:{' '}
                </span>
                {item.prevention}
              </div>

              <div className="rounded-lg border border-dashed border-[#303030] bg-[#090909] p-3 text-xs">
                <span className="mr-1.5 rounded bg-[#222222] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[#C0C0C0]">
                  Educational Example
                </span>
                <span className="italic text-[#AEB4BE]">{item.example}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
