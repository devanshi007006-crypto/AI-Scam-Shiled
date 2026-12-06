import React from 'react';
import type { RedFlag } from '../../types/scam';

const SEVERITY_BADGE: Record<RedFlag['severity'], string> = {
  critical: 'bg-[#B51225]/30 text-[#F5F5F5] border-[#E32636]',
  high: 'bg-[#E32636]/20 text-[#E32636] border-[#E32636]/60',
  medium: 'bg-[#222222] text-[#C0C0C0] border-[#E32636]/40',
  low: 'bg-[#222222] text-[#AEB4BE] border-[#303030]',
};

export default function ThreatIndicator({ redFlag }: { redFlag: RedFlag }) {
  return (
    <div className="rounded-lg border border-[#303030] bg-[#111111] p-4 transition-colors hover:border-[#777777]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className={`rounded border px-2 py-0.5 text-[10px] font-bold uppercase ${
              SEVERITY_BADGE[redFlag.severity] || SEVERITY_BADGE.medium
            }`}
          >
            {redFlag.severity}
          </span>
          <span className="text-sm font-semibold text-[#F5F5F5]">{redFlag.title}</span>
        </div>
        <div className="flex items-center gap-2">
          {typeof redFlag.score_contribution === 'number' && (
            <span className="rounded bg-[#222222] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#C0C0C0] ring-1 ring-[#303030]">
              +{redFlag.score_contribution} pts
            </span>
          )}
          <span className="text-[11px] text-[#777777]">{redFlag.source_module}</span>
        </div>
      </div>
      <p className="mt-2 text-xs text-[#AEB4BE]">
        <span className="font-semibold text-[#777777]">Evidence: </span>
        <code className="rounded bg-[#222222] px-1.5 py-0.5 text-[#F5F5F5]">{redFlag.evidence}</code>
      </p>
      <p className="mt-1.5 text-xs leading-relaxed text-[#AEB4BE]">
        <span className="font-semibold text-[#F5F5F5]">Why it matters: </span>
        {redFlag.why_it_matters}
      </p>
      {redFlag.recommended_action && (
        <p className="mt-1.5 text-xs text-[#C0C0C0]">
          <span className="font-semibold text-[#E32636]">Recommended action: </span>
          {redFlag.recommended_action}
        </p>
      )}
    </div>
  );
}
