import React, { useState } from 'react';
import { MailWarning, Loader2, Trash2, Beaker } from 'lucide-react';
import { api } from '../api/client';
import type { AnalysisResult } from '../types/scam';
import RiskReport from './RiskReport';
import { ErrorState, LoadingState } from './ui/StatusStates';

const EMAIL_SAMPLES = [
  {
    id: 'phishing_paypal',
    label: 'Account Suspension Phish',
    tag: 'HIGH/CRITICAL',
    displayName: 'PayPal Security Team',
    sender: 'security-alert@paypa1-support.top',
    subject: 'URGENT: Unusual login activity detected — Verify your account within 12 hours',
    urls: 'https://paypa1-security-check.top/auth?redirect=login',
    body: 'Dear Customer,\n\nUnusual login activity detected on your account. Your wallet has been temporarily restricted. Verify your account and confirm your identity within 12 hours or permanent suspension will follow.\n\nClick here to validate your login.',
  },
  {
    id: 'spoofed_bank_gmail',
    label: 'Spoofed Display Name (Gmail)',
    tag: 'HIGH',
    displayName: 'HDFC Bank KYC Support',
    sender: 'hdfc.kyc.helpdesk24@gmail.com',
    subject: 'Immediate KYC Update Required to Prevent Account Hold',
    urls: 'http://hdfc-kyc-update.xyz/verify',
    body: 'Dear Customer, your KYC update is pending and your account will be blocked within 24 hours. Click this link and share your OTP to complete KYC immediately.',
  },
  {
    id: 'fake_hr_email',
    label: 'Fake Internship Offer Email',
    tag: 'HIGH',
    displayName: 'Global Careers HR',
    sender: 'hr.careers.global@gmail.com',
    subject: 'Congratulations! Offer Letter & Laptop Dispatch Confirmation',
    urls: '',
    body: 'Congratulations! You have been selected for a Work From Home Data Analyst internship paying Rs. 35,000/month with no experience required. To confirm your offer letter and laptop dispatch, pay a refundable registration fee of Rs. 1,499 via UPI to hrverify@ybl and message our HR manager on WhatsApp immediately.',
  },
  {
    id: 'legit_promo_email',
    label: 'Legitimate Store Newsletter',
    tag: 'LOW',
    displayName: 'Amazon India',
    sender: 'updates@amazon.in',
    subject: 'Weekend Electronics Sale is live',
    urls: 'https://www.amazon.in',
    body: 'Weekend Electronics Sale is live! Get up to 25% off on headphones, monitors, and accessories. Browse deals directly inside the official Amazon app or at https://www.amazon.in',
  },
];

export default function EmailAnalyzer({
  isAuthenticated = true,
  onRequireAuth,
  onSavedHistory,
}: {
  isAuthenticated?: boolean;
  onRequireAuth?: () => void;
  onSavedHistory?: () => void;
}) {
  const [senderDisplayName, setSenderDisplayName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [urlsText, setUrlsText] = useState('');
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onRequireAuth?.();
      return;
    }
    if (body.trim().length < 3) {
      setError('Please enter at least 3 characters in the email body.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const parsedUrls = urlsText
        .split(/[\n,\s]+/)
        .map((u) => u.trim())
        .filter(Boolean);

      const res = await api.analyzeEmail({
        sender_display_name: senderDisplayName.trim() || null,
        sender_email: senderEmail.trim() || null,
        subject: subject.trim() || null,
        body: body.trim(),
        urls: parsedUrls.length > 0 ? parsedUrls : null,
        save_history: true,
      });
      setResult(res);
      if (onSavedHistory) onSavedHistory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Email analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#303030] bg-[#181818] p-6 shadow-xl">
        <h2 className="flex items-center gap-2 text-xl font-bold text-[#F5F5F5]">
          <MailWarning className="h-5 w-5 text-[#E32636]" />
          Email Security Analyzer
        </h2>
        <p className="mt-1 text-xs text-[#AEB4BE]">
          Inspect sender display-name spoofing, sender domain mismatches, subject urgency, phishing language, and embedded links.
        </p>

        <div className="mt-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#C0C0C0]">
            <Beaker className="h-3.5 w-3.5 text-[#E32636]" />
            <span>Sample Email Cases:</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {EMAIL_SAMPLES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setSenderDisplayName(s.displayName);
                  setSenderEmail(s.sender);
                  setSubject(s.subject);
                  setUrlsText(s.urls);
                  setBody(s.body);
                  setError('');
                }}
                className="rounded-lg border border-[#303030] bg-[#222222] px-2.5 py-1.5 text-left text-xs transition hover:border-[#E32636]/60 hover:bg-[#111111]"
              >
                <span className="font-medium text-[#F5F5F5]">{s.label}</span>
                <span className="ml-1.5 text-[10px] text-[#777777]">({s.tag})</span>
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleAnalyze} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#AEB4BE]">
                Sender Display Name <span className="text-[#777777]">(Optional)</span>
              </label>
              <input
                type="text"
                value={senderDisplayName}
                onChange={(e) => setSenderDisplayName(e.target.value)}
                placeholder="e.g. HDFC Bank KYC Support"
                className="mt-1.5 w-full rounded-lg border border-[#AEB4BE]/40 bg-[#222222] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder-[#777777] focus:border-[#E32636] focus:outline-none focus:ring-1 focus:ring-[#E32636]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#AEB4BE]">
                Sender Email Address <span className="text-[#777777]">(Optional)</span>
              </label>
              <input
                type="text"
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder="e.g. security-alert@paypa1-support.top"
                className="mt-1.5 w-full rounded-lg border border-[#AEB4BE]/40 bg-[#222222] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder-[#777777] focus:border-[#E32636] focus:outline-none focus:ring-1 focus:ring-[#E32636]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#AEB4BE]">Email Subject</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. URGENT: Verify your account within 12 hours"
                className="mt-1.5 w-full rounded-lg border border-[#AEB4BE]/40 bg-[#222222] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder-[#777777] focus:border-[#E32636] focus:outline-none focus:ring-1 focus:ring-[#E32636]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#AEB4BE]">
                Optional Extracted URLs <span className="text-[#777777]">(Comma or newline separated)</span>
              </label>
              <input
                type="text"
                value={urlsText}
                onChange={(e) => setUrlsText(e.target.value)}
                placeholder="e.g. https://paypa1-security-check.top/auth"
                className="mt-1.5 w-full rounded-lg border border-[#AEB4BE]/40 bg-[#222222] px-3.5 py-2.5 font-mono text-xs text-[#F5F5F5] placeholder-[#777777] focus:border-[#E32636] focus:outline-none focus:ring-1 focus:ring-[#E32636]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#AEB4BE]">Email Body</label>
            <textarea
              rows={6}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Paste the full email content here..."
              className="mt-1.5 w-full rounded-lg border border-[#AEB4BE]/40 bg-[#222222] px-4 py-3 text-sm text-[#F5F5F5] placeholder-[#777777] focus:border-[#E32636] focus:outline-none focus:ring-1 focus:ring-[#E32636]"
            />
          </div>

          <ErrorState message={error} />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setSenderDisplayName('');
                setSenderEmail('');
                setSubject('');
                setUrlsText('');
                setBody('');
                setError('');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#AEB4BE]/40 bg-[#222222] px-3.5 py-2 text-xs font-medium text-[#C0C0C0] transition hover:text-[#F5F5F5]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>

            <button
              type="submit"
              disabled={loading || body.trim().length < 3}
              className="inline-flex items-center gap-2 rounded-lg bg-[#E32636] px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#E32636]/20 transition hover:bg-[#B51225] disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing Email...
                </>
              ) : (
                <>
                  <MailWarning className="h-4 w-4" />
                  Analyze Email
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {loading ? (
        <LoadingState message="Inspecting sender spoofing, links & manipulation signals..." />
      ) : (
        result && <RiskReport result={result} />
      )}
    </div>
  );
}
