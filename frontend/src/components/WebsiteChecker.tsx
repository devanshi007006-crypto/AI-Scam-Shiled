import React, { useState } from 'react';
import {
  Globe,
  Loader2,
  ShieldAlert,
  CheckCircle2,
  HelpCircle,
  Lock,
  Unlock,
  Info,
} from 'lucide-react';
import { api } from '../api/client';
import { URL_SAMPLES } from '../data/samples';
import type { RiskLevel, UrlFinding } from '../types/scam';
import RiskBadge from './ui/RiskBadge';
import { ErrorState, LoadingState } from './ui/StatusStates';

export default function WebsiteChecker({
  isAuthenticated = true,
  onRequireAuth,
  onSavedHistory,
}: {
  isAuthenticated?: boolean;
  onRequireAuth?: () => void;
  onSavedHistory?: () => void;
}) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [finding, setFinding] = useState<UrlFinding | null>(null);

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onRequireAuth?.();
      return;
    }
    const trimmed = url.trim();
    if (trimmed.length < 4 || !trimmed.includes('.')) {
      setError('Please enter a valid URL or domain name (e.g. https://example.com).');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await api.checkUrl({ url: trimmed, save_history: true });
      setFinding(res);
      if (onSavedHistory) onSavedHistory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'URL check failed.');
    } finally {
      setLoading(false);
    }
  };

  const getRiskLevel = (score: number): RiskLevel => {
    if (score >= 75) return 'CRITICAL';
    if (score >= 50) return 'HIGH';
    if (score >= 25) return 'MODERATE';
    return 'LOW';
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#303030] bg-[#181818] p-6 shadow-xl">
        <h2 className="flex items-center gap-2 text-xl font-bold text-[#F5F5F5]">
          <Globe className="h-5 w-5 text-[#E32636]" />
          Website Safety Checker
        </h2>
        <p className="mt-1 text-xs text-[#AEB4BE]">
          Inspects HTTPS, domain structure, URL shorteners, IP-based URLs, lookalike domains, and suspicious parameters —{' '}
          <strong className="text-[#F5F5F5]">without ever opening or executing the target website</strong>.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {URL_SAMPLES.map((sampleUrl) => (
            <button
              key={sampleUrl}
              type="button"
              onClick={() => {
                setUrl(sampleUrl);
                setError('');
              }}
              className="rounded-lg border border-[#303030] bg-[#222222] px-2.5 py-1 font-mono text-[11px] text-[#C0C0C0] transition hover:border-[#E32636]/60 hover:text-[#F5F5F5]"
            >
              {sampleUrl}
            </button>
          ))}
        </div>

        <form onSubmit={handleCheck} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Enter URL to inspect (e.g. https://example.com or http://sbi-kyc.xyz)"
            className="flex-1 rounded-lg border border-[#AEB4BE]/40 bg-[#222222] px-4 py-3 font-mono text-sm text-[#F5F5F5] placeholder-[#777777] focus:border-[#E32636] focus:outline-none focus:ring-1 focus:ring-[#E32636]"
          />
          <button
            type="submit"
            disabled={loading || url.trim().length < 4}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#E32636] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#E32636]/20 transition hover:bg-[#B51225] disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Inspecting...
              </>
            ) : (
              'Analyze Website'
            )}
          </button>
        </form>

        <div className="mt-3">
          <ErrorState message={error} />
        </div>
      </div>

      {loading && <LoadingState message="Inspecting URL structure & domain indicators..." />}

      {!loading && finding && (
        <div className="space-y-5">
          {finding.history_saved === false && (
            <div className="flex items-start gap-2.5 rounded-lg border border-[#E32636]/50 bg-[#181818] px-4 py-3 text-xs text-[#AEB4BE]">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#E32636]" />
              <div>
                <span className="font-semibold text-[#F5F5F5]">History not saved: </span>
                <span>{finding.history_save_error || 'Unable to persist this URL check to Supabase.'}</span>
              </div>
            </div>
          )}
          <div className="rounded-xl border border-[#303030] bg-[#181818] p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <RiskBadge level={getRiskLevel(finding.risk_score)} />
                  <span className="text-xs uppercase tracking-wider text-[#777777]">Parsed Target</span>
                </div>
                <h3 className="font-mono text-lg font-bold text-[#F5F5F5] break-all">
                  {finding.normalized_url}
                </h3>
                <p className="text-xs text-[#AEB4BE]">{finding.reputation_status}</p>
              </div>

              <div className="rounded-xl border border-[#303030] bg-[#111111] px-6 py-4 text-center">
                <span className="text-[11px] uppercase text-[#AEB4BE]">Website Risk Score</span>
                <div
                  className={`text-4xl font-extrabold tabular-nums ${
                    finding.risk_score >= 50
                      ? 'text-[#E32636]'
                      : finding.risk_score >= 25
                      ? 'text-[#F5F5F5]'
                      : 'text-[#C0C0C0]'
                  }`}
                >
                  {finding.risk_score}
                  <span className="text-base font-medium text-[#777777]">/100</span>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#303030] bg-[#111111] p-3 text-xs text-[#AEB4BE]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#C0C0C0]" />
              <span>
                <strong className="text-[#F5F5F5]">Important:</strong> Presence of HTTPS only means traffic is
                encrypted in transit—phishing and scam sites also use HTTPS. Always verify the exact domain name.
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              <div className="rounded-lg bg-[#111111] p-3 ring-1 ring-[#303030]">
                <div className="text-[11px] text-[#777777]">HTTPS</div>
                <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold">
                  {finding.uses_https ? (
                    <>
                      <Lock className="h-3.5 w-3.5 text-[#C0C0C0]" />
                      <span className="text-[#F5F5F5]">Available</span>
                    </>
                  ) : (
                    <>
                      <Unlock className="h-3.5 w-3.5 text-[#E32636]" />
                      <span className="text-[#E32636]">Not HTTPS</span>
                    </>
                  )}
                </div>
              </div>

              <div className="rounded-lg bg-[#111111] p-3 ring-1 ring-[#303030]">
                <div className="text-[11px] text-[#777777]">Parsed Domain</div>
                <div className="mt-1 truncate font-mono text-xs font-semibold text-[#F5F5F5]">
                  {finding.domain || '—'}
                </div>
              </div>

              <div className="rounded-lg bg-[#111111] p-3 ring-1 ring-[#303030]">
                <div className="text-[11px] text-[#777777]">Shortened URL</div>
                <div className="mt-1 text-xs font-semibold text-[#F5F5F5]">
                  {finding.is_shortener ? 'Yes (Hidden Target)' : 'No'}
                </div>
              </div>

              <div className="rounded-lg bg-[#111111] p-3 ring-1 ring-[#303030]">
                <div className="text-[11px] text-[#777777]">IP-Based URL</div>
                <div className="mt-1 text-xs font-semibold text-[#F5F5F5]">
                  {finding.is_ip_address ? 'Yes (High Risk)' : 'No'}
                </div>
              </div>

              <div className="rounded-lg bg-[#111111] p-3 ring-1 ring-[#303030]">
                <div className="text-[11px] text-[#777777]">Lookalike Domain</div>
                <div className="mt-1 truncate text-xs font-semibold text-[#E32636]">
                  {finding.lookalike_target || 'None detected'}
                </div>
              </div>

              <div className="rounded-lg bg-[#111111] p-3 ring-1 ring-[#303030]">
                <div className="text-[11px] text-[#777777]">Suspicious Params</div>
                <div className="mt-1 text-xs font-semibold text-[#F5F5F5]">
                  {finding.has_suspicious_params ? 'Detected' : 'None'}
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-xl border border-[#303030] bg-[#181818] p-5">
              <h4 className="flex items-center gap-2 text-sm font-semibold text-[#F5F5F5]">
                {finding.risk_score >= 25 ? (
                  <ShieldAlert className="h-4 w-4 text-[#E32636]" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-[#C0C0C0]" />
                )}
                Detected Warning Signs & Technical Findings
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-[#AEB4BE]">
                {finding.verified_findings.map((item, i) => (
                  <li key={i} className="rounded-lg bg-[#111111] p-2.5 ring-1 ring-[#303030]">
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[#303030] bg-[#181818] p-5">
              <h4 className="flex items-center gap-2 text-sm font-semibold text-[#F5F5F5]">
                <HelpCircle className="h-4 w-4 text-[#C0C0C0]" />
                Verification Limitations & Safety Boundaries
              </h4>
              {finding.unconfirmed_indicators?.length > 0 ? (
                <ul className="mt-3 space-y-2 text-xs text-[#AEB4BE]">
                  {finding.unconfirmed_indicators.map((item, i) => (
                    <li key={i} className="rounded-lg bg-[#111111] p-2.5 ring-1 ring-[#303030]">
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-xs text-[#777777]">All structural indicators were verified.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
