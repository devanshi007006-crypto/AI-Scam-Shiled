import React from 'react';
import { Sparkles } from 'lucide-react';
import type { AnalysisResult, RiskLevel } from '../../types/scam';
import RiskBadge from './RiskBadge';

const SCORE_STYLES: Record<RiskLevel, { bar: string; text: string; border: string }> = {
  LOW: {
    bar: 'from-[#777777] to-[#C0C0C0]',
    text: 'text-[#C0C0C0]',
    border: 'border-[#303030]',
  },
  MODERATE: {
    bar: 'from-[#777777] to-[#E32636]',
    text: 'text-[#F5F5F5]',
    border: 'border-[#E32636]/45',
  },
  HIGH: {
    bar: 'from-[#B51225] to-[#E32636]',
    text: 'text-[#E32636]',
    border: 'border-[#E32636]/65',
  },
  CRITICAL: {
    bar: 'from-[#B51225] to-[#E32636]',
    text: 'text-[#E32636]',
    border: 'border-[#E32636]',
  },
};

export default function RiskScoreCard({ result }: { result: AnalysisResult }) {
  const style = SCORE_STYLES[result.risk_level] || SCORE_STYLES.MODERATE;
  const isHybrid = result.engine_mode === 'local_plus_gemini' || result.ai_enhanced;

  return (
    <div className={`rounded-xl border ${style.border} bg-[#181818] p-6 shadow-xl`}>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <RiskBadge level={result.risk_level} />
            <span className="rounded-full bg-[#222222] px-3 py-1 text-xs font-semibold text-[#C0C0C0] ring-1 ring-[#303030]">
              {result.threat_category}
            </span>
            {isHybrid ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#222222] px-2.5 py-1 text-xs font-medium text-[#F5F5F5] ring-1 ring-[#E32636]/50">
                <Sparkles className="h-3 w-3 text-[#E32636]" />
                Local Detection + Gemini (Vertex AI)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#222222] px-2.5 py-1 text-xs font-medium text-[#AEB4BE] ring-1 ring-[#303030]">
                Local Detection Only
              </span>
            )}
          </div>
          <h3 className="text-lg font-bold text-[#F5F5F5]">Explainable Risk Assessment</h3>
          <p className="max-w-3xl text-sm leading-relaxed text-[#AEB4BE]">{result.explanation}</p>

          {result.gemini_analysis ? (
            <div className="mt-2 space-y-2 rounded-lg border border-[#E32636]/35 bg-[#111111] p-3.5 text-xs leading-relaxed text-[#AEB4BE]">
              <div>
                <span className="font-semibold text-[#E32636]">
                  Gemini Contextual Analysis ({result.gemini_analysis.model || 'Vertex AI'}):{' '}
                </span>
                {result.gemini_analysis.simple_explanation}
              </div>
              <div>
                <span className="font-semibold text-[#F5F5F5]">Inferred Intent: </span>
                {result.gemini_analysis.contextual_intent}
              </div>
              {result.gemini_analysis.social_engineering_patterns?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {result.gemini_analysis.social_engineering_patterns.map((pat, i) => (
                    <span
                      key={i}
                      className="rounded border border-[#303030] bg-[#181818] px-2 py-0.5 text-[10px] text-[#C0C0C0]"
                    >
                      {pat}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : (
            result.gemini_status && (
              <p className="text-[11px] text-[#777777]">Engine Note: {result.gemini_status}</p>
            )
          )}
        </div>

        <div className="flex shrink-0 flex-col items-center justify-center rounded-xl border border-[#303030] bg-[#111111] px-7 py-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#AEB4BE]">
            Risk Score
          </span>
          <div className={`mt-1 text-5xl font-extrabold tabular-nums ${style.text}`}>
            {result.risk_score}
            <span className="text-lg font-medium text-[#777777]">/100</span>
          </div>
          <div className="mt-3 h-2.5 w-36 overflow-hidden rounded-full bg-[#222222]">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${style.bar} transition-all duration-500`}
              style={{ width: `${Math.max(4, result.risk_score)}%` }}
            />
          </div>
          <span className="mt-2 text-center text-[11px] text-[#777777]">
            Heuristic Confidence: <strong className="text-[#C0C0C0]">{result.confidence_level}</strong>{' '}
            <span className="text-[10px]">(uncalibrated)</span>
          </span>
          {typeof result.local_risk_score === 'number' && result.local_risk_score !== result.risk_score && (
            <span className="mt-1 text-[10px] text-[#777777]">
              Local Baseline: {result.local_risk_score}/100
            </span>
          )}
        </div>
      </div>

      {result.module_scores && (
        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#303030] pt-5 sm:grid-cols-4">
          {Object.entries(result.module_scores).map(([mod, val]) => (
            <div key={mod} className="rounded-lg bg-[#111111] p-3 ring-1 ring-[#303030]">
              <div className="flex items-center justify-between text-xs text-[#AEB4BE]">
                <span className="capitalize">{mod.replace('_', ' ')}</span>
                <span className="font-mono font-semibold text-[#F5F5F5]">{val}/100</span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#222222]">
                <div
                  className={`h-full rounded-full ${
                    val >= 50 ? 'bg-[#E32636]' : val >= 20 ? 'bg-[#B51225]' : 'bg-[#C0C0C0]'
                  }`}
                  style={{ width: `${Math.max(3, val)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
