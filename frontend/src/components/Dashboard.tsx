import React, { useMemo, useState } from 'react';
import {
  ShieldAlert,
  Activity,
  AlertOctagon,
  Clock,
  ArrowRight,
  Globe,
  Loader2,
  Trash2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import { api } from '../api/client';
import { TEST_SAMPLES } from '../data/samples';
import type { AnalysisResult, DashboardStats, HistoryItem } from '../types/scam';
import type { NavTab } from './Sidebar';
import StatCard from './ui/StatCard';
import RiskBadge from './ui/RiskBadge';
import { EmptyState, ErrorState } from './ui/StatusStates';

const RISK_COLORS: Record<string, string> = {
  LOW: '#C0C0C0',
  MODERATE: '#777777',
  HIGH: '#E32636',
  CRITICAL: '#B51225',
};

const QUICK_CATEGORIES = [
  { value: 'auto', label: 'Automatic Detection' },
  { value: 'sms_message', label: 'Phishing / SMS' },
  { value: 'payment_upi', label: 'Financial / UPI Fraud' },
  { value: 'job_offer', label: 'Fake Job Offer' },
  { value: 'shopping_promo', label: 'Fake Offer / Promo' },
  { value: 'social_support', label: 'Social Engineering / Impersonation' },
];

interface DashboardProps {
  stats: DashboardStats | null;
  history: HistoryItem[];
  isAuthenticated?: boolean;
  onRequireAuth?: () => void;
  onNavigate: (tab: NavTab) => void;
  onAnalysisComplete: (result: AnalysisResult) => void;
  onOpenHistoryItem: (item: HistoryItem) => void;
}

export default function Dashboard({
  stats,
  history,
  isAuthenticated = true,
  onRequireAuth,
  onNavigate,
  onAnalysisComplete,
  onOpenHistoryItem,
}: DashboardProps) {
  const [quickText, setQuickText] = useState('');
  const [quickCategory, setQuickCategory] = useState('auto');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleQuickAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onRequireAuth?.();
      return;
    }
    if (quickText.trim().length < 3) {
      setError('Please enter at least 3 characters to analyze.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await api.analyze({
        content: quickText,
        context_type: quickCategory,
        save_history: true,
      });
      onAnalysisComplete(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  const total = stats?.total_analyses ?? 0;
  const threats = stats?.threats_detected ?? 0;
  const riskDist = stats?.risk_distribution ?? [];
  const catDist = stats?.category_distribution ?? [];
  const recent = stats?.recent_activity ?? [];

  const highRiskCases = useMemo(() => {
    const high = riskDist.find((r) => r.level === 'HIGH')?.count ?? 0;
    const crit = riskDist.find((r) => r.level === 'CRITICAL')?.count ?? 0;
    return high + crit;
  }, [riskDist]);

  const timelineData = useMemo(() => {
    if (!history || history.length === 0) return [];
    const byDate: Record<string, number> = {};
    [...history].reverse().forEach((item) => {
      const day = new Date(item.created_at).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      });
      byDate[day] = (byDate[day] || 0) + 1;
    });
    return Object.entries(byDate)
      .slice(-7)
      .map(([date, count]) => ({ date, count }));
  }, [history]);

  return (
    <div className="space-y-6">
      {/* Greeting Hero */}
      <div className="relative overflow-hidden rounded-xl border border-[#303030] bg-gradient-to-br from-[#181818] via-[#111111] to-[#090909] p-6 shadow-xl">
        <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[#E32636]/10 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <span className="inline-block rounded-full border border-[#303030] bg-[#222222] px-3 py-1 text-[11px] font-semibold tracking-wide text-[#C0C0C0]">
              DETECT. UNDERSTAND. STAY PROTECTED.
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-[#F5F5F5] sm:text-3xl">
              Welcome to AI Scam Shield
            </h2>
            <p className="text-sm leading-relaxed text-[#AEB4BE]">
              An explainable cybersecurity command center that detects phishing messages, fraudulent websites,
              suspicious emails, fake offers, and social engineering—explaining every threat indicator in plain language.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('analyze')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#E32636] px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-[#E32636]/20 transition hover:bg-[#B51225]"
            >
              Analyze a Potential Scam
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => onNavigate('website')}
              className="inline-flex items-center gap-2 rounded-lg border border-[#AEB4BE]/40 bg-[#222222] px-5 py-2.5 text-xs font-semibold text-[#F5F5F5] transition hover:border-[#AEB4BE]"
            >
              <Globe className="h-4 w-4 text-[#C0C0C0]" />
              Check Website
            </button>
          </div>
        </div>
      </div>

      {/* Four Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Analyses"
          value={total}
          subtitle="Messages, emails & URLs scanned"
          icon={Activity}
        />
        <StatCard
          label="Threats Detected"
          value={threats}
          subtitle="Moderate, High, or Critical risk"
          icon={ShieldAlert}
          highlightRed={threats > 0}
        />
        <StatCard
          label="High-Risk Cases"
          value={highRiskCases}
          subtitle="High & Critical severity alerts"
          icon={AlertOctagon}
          highlightRed={highRiskCases > 0}
        />
        <StatCard
          label="Recent Activity"
          value={recent.length}
          subtitle={recent[0] ? `Latest: ${recent[0].risk_level}` : 'No scans recorded yet'}
          icon={Clock}
        />
      </div>

      {/* Prominent Quick Analysis Card */}
      <div className="rounded-xl border border-[#303030] bg-[#181818] p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[#F5F5F5]">Quick Threat Analysis</h3>
            <p className="text-xs text-[#AEB4BE]">
              Paste suspicious text or load a sample message for immediate multi-layer inspection.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {TEST_SAMPLES.slice(0, 4).map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => {
                  setQuickText(sample.content);
                  setQuickCategory(sample.context_type);
                  setError('');
                }}
                className="rounded-md border border-[#303030] bg-[#222222] px-2.5 py-1 text-[11px] font-medium text-[#C0C0C0] transition hover:border-[#E32636]/60 hover:text-[#F5F5F5]"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleQuickAnalyze} className="mt-4 space-y-3">
          <div className="grid gap-3 lg:grid-cols-4">
            <div className="lg:col-span-3">
              <textarea
                rows={3}
                value={quickText}
                onChange={(e) => setQuickText(e.target.value)}
                placeholder="Paste suspicious SMS, WhatsApp message, job offer, or link here..."
                className="w-full rounded-lg border border-[#AEB4BE]/40 bg-[#222222] px-4 py-3 text-sm text-[#F5F5F5] placeholder-[#777777] focus:border-[#E32636] focus:outline-none focus:ring-1 focus:ring-[#E32636]"
              />
            </div>
            <div className="flex flex-col justify-between gap-2.5">
              <select
                value={quickCategory}
                onChange={(e) => setQuickCategory(e.target.value)}
                className="w-full rounded-lg border border-[#AEB4BE]/40 bg-[#222222] px-3 py-2.5 text-xs text-[#F5F5F5] focus:border-[#E32636] focus:outline-none"
              >
                {QUICK_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setQuickText('');
                    setError('');
                  }}
                  className="inline-flex items-center justify-center rounded-lg border border-[#AEB4BE]/40 bg-[#222222] px-3 py-2.5 text-xs font-semibold text-[#C0C0C0] transition hover:text-[#F5F5F5]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="submit"
                  disabled={loading || quickText.trim().length < 3}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#E32636] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#B51225] disabled:opacity-50"
                >
                  {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Analyze'}
                </button>
              </div>
            </div>
          </div>
          <ErrorState message={error} />
        </form>
      </div>

      {/* Analytics Charts (Recharts - Monochromatic + Crimson) */}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-xl border border-[#303030] bg-[#181818] p-5">
          <h3 className="text-sm font-semibold text-[#F5F5F5]">Risk-Level Distribution</h3>
          <p className="text-xs text-[#777777]">Live breakdown from SQLite history</p>
          <div className="mt-4 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskDist} margin={{ top: 10, right: 10, left: -24, bottom: 0 }}>
                <XAxis dataKey="level" stroke="#777777" fontSize={10} />
                <YAxis allowDecimals={false} stroke="#777777" fontSize={10} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111111',
                    borderColor: '#303030',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                    color: '#F5F5F5',
                  }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {riskDist.map((entry, idx) => (
                    <Cell key={idx} fill={RISK_COLORS[entry.level] || '#C0C0C0'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-[#303030] bg-[#181818] p-5">
          <h3 className="text-sm font-semibold text-[#F5F5F5]">Scam Category Distribution</h3>
          <p className="text-xs text-[#777777]">Top detected threat classifications</p>
          {catDist.length > 0 ? (
            <div className="mt-4 h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={catDist} layout="vertical" margin={{ top: 5, right: 15, left: 10, bottom: 0 }}>
                  <XAxis type="number" allowDecimals={false} stroke="#777777" fontSize={10} />
                  <YAxis type="category" dataKey="category" width={110} stroke="#AEB4BE" fontSize={10} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#111111',
                      borderColor: '#303030',
                      borderRadius: '0.5rem',
                      fontSize: '12px',
                      color: '#F5F5F5',
                    }}
                  />
                  <Bar dataKey="count" fill="#E32636" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="mt-4">
              <EmptyState title="No Category Data" description="Run analyses to populate category trends." />
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[#303030] bg-[#181818] p-5">
          <h3 className="text-sm font-semibold text-[#F5F5F5]">Analysis Activity Over Time</h3>
          <p className="text-xs text-[#777777]">Daily scan volume</p>
          {timelineData.length > 0 ? (
            <div className="mt-4 h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timelineData} margin={{ top: 10, right: 10, left: -24, bottom: 0 }}>
                  <XAxis dataKey="date" stroke="#777777" fontSize={10} />
                  <YAxis allowDecimals={false} stroke="#777777" fontSize={10} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#111111',
                      borderColor: '#303030',
                      borderRadius: '0.5rem',
                      fontSize: '12px',
                      color: '#F5F5F5',
                    }}
                  />
                  <Area type="monotone" dataKey="count" stroke="#E32636" fill="#E32636" fillOpacity={0.18} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="mt-4">
              <EmptyState title="No Activity Yet" description="Timeline updates automatically after scans." />
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="rounded-xl border border-[#303030] bg-[#181818] p-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#F5F5F5]">Recent Analysis Activity</h3>
            <p className="text-xs text-[#777777]">Select any record to view its full explainable report</p>
          </div>
          <button
            onClick={() => onNavigate('history')}
            className="text-xs font-medium text-[#E32636] transition hover:text-[#F5F5F5]"
          >
            View All History →
          </button>
        </div>

        {recent.length > 0 ? (
          <div className="mt-4 space-y-2.5">
            {recent.map((item) => (
              <button
                key={item.id}
                onClick={() => onOpenHistoryItem(item)}
                className="flex w-full flex-col justify-between gap-3 rounded-lg border border-[#303030] bg-[#111111] p-3.5 text-left transition hover:border-[#E32636]/55 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <RiskBadge level={item.risk_level} score={item.risk_score} showIcon={false} />
                    <span className="text-xs font-semibold text-[#F5F5F5]">{item.threat_category}</span>
                  </div>
                  <p className="truncate text-xs text-[#AEB4BE]">{item.input_preview}</p>
                </div>
                <span className="shrink-0 font-mono text-[11px] text-[#777777]">
                  {new Date(item.created_at).toLocaleString()}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="mt-4">
            <EmptyState
              title="No Recent Analyses"
              description="Submit a suspicious message or URL above to generate your first threat report."
            />
          </div>
        )}
      </div>
    </div>
  );
}
