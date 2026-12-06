import React from 'react';
import { PhoneCall } from 'lucide-react';
import type { Recommendation } from '../../types/scam';

const PRIORITY_STYLES: Record<Recommendation['priority'], string> = {
  immediate: 'border-[#E32636]/60 bg-[#B51225]/10 text-[#F5F5F5]',
  important: 'border-[#E32636]/30 bg-[#222222] text-[#AEB4BE]',
  precaution: 'border-[#303030] bg-[#111111] text-[#AEB4BE]',
};

export default function RecommendationCard({
  recommendations,
}: {
  recommendations: Recommendation[];
}) {
  return (
    <div className="rounded-xl border border-[#303030] bg-[#181818] p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="flex items-center gap-2 text-base font-semibold text-[#F5F5F5]">
          <PhoneCall className="h-4 w-4 text-[#E32636]" />
          Actionable Safety Assistant — Recommended Next Steps
        </h4>
        <span className="text-xs text-[#AEB4BE]">India Cybercrime Helpline: 1930 | cybercrime.gov.in</span>
      </div>
      <div className="mt-4 space-y-2.5">
        {recommendations?.map((rec, idx) => (
          <div
            key={idx}
            className={`rounded-lg border p-3.5 ${PRIORITY_STYLES[rec.priority] || PRIORITY_STYLES.precaution}`}
          >
            <div className="flex items-center gap-2 text-sm font-semibold">
              <span className="rounded bg-[#090909] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#E32636] ring-1 ring-[#303030]">
                {rec.priority}
              </span>
              <span className="text-[#F5F5F5]">{rec.action}</span>
            </div>
            <p className="mt-1 text-xs text-[#AEB4BE]">{rec.reason}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
