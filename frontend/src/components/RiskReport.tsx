import React from 'react';
import { AlertTriangle, Link2, Lock } from 'lucide-react';
import type { AnalysisResult } from '../types/scam';
import RiskScoreCard from './ui/RiskScoreCard';
import ExplanationCard from './ui/ExplanationCard';
import RecommendationCard from './ui/RecommendationCard';

export default function RiskReport({ result }: { result: AnalysisResult | null }) {
  if (!result) return null;

  return (
    <div className="space-y-5">
      {result.history_saved === false && (
        <div className="flex items-start gap-2.5 rounded-lg border border-[#E32636]/50 bg-[#181818] px-4 py-3 text-xs text-[#AEB4BE]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#E32636]" />
          <div>
            <span className="font-semibold text-[#F5F5F5]">History not saved: </span>
            <span>{result.history_save_error || 'Unable to persist this record to Supabase.'}</span>
          </div>
        </div>
      )}

      <RiskScoreCard result={result} />

      {(result.suspicious_phrases?.length > 0 || result.extracted_urls?.length > 0) && (
        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-xl border border-[#303030] bg-[#181818] p-5">
            <h4 className="flex items-center gap-2 text-sm font-semibold text-[#F5F5F5]">
              <AlertTriangle className="h-4 w-4 text-[#E32636]" />
              Extracted Suspicious Phrases
            </h4>
            {result.suspicious_phrases?.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {result.suspicious_phrases.map((phrase, i) => (
                  <span
                    key={i}
                    className="rounded-md border border-[#E32636]/40 bg-[#111111] px-2.5 py-1 font-mono text-xs text-[#F5F5F5]"
                  >
                    "{phrase}"
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-xs text-[#777777]">No suspicious phrases extracted.</p>
            )}
          </div>

          <div className="rounded-xl border border-[#303030] bg-[#181818] p-5">
            <h4 className="flex items-center gap-2 text-sm font-semibold text-[#F5F5F5]">
              <Link2 className="h-4 w-4 text-[#C0C0C0]" />
              Detected URLs (Not Executed)
            </h4>
            {result.extracted_urls?.length > 0 ? (
              <div className="mt-3 space-y-2">
                {result.extracted_urls.map((u, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-lg border border-[#303030] bg-[#111111] px-3 py-2 font-mono text-xs text-[#AEB4BE] break-all"
                  >
                    <span>{u}</span>
                    <span title="Safely parsed only" className="ml-2 shrink-0">
                      <Lock className="h-3.5 w-3.5 text-[#777777]" />
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-xs text-[#777777]">No URLs found in the submitted text.</p>
            )}
          </div>
        </div>
      )}

      <ExplanationCard
        redFlags={result.red_flags || []}
        limitations={result.analysis_limitations}
      />

      <RecommendationCard recommendations={result.recommendations || []} />
    </div>
  );
}
