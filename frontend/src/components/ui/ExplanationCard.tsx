import React from 'react';
import { Cpu, CheckCircle2, Info } from 'lucide-react';
import type { RedFlag } from '../../types/scam';
import ThreatIndicator from './ThreatIndicator';

interface ExplanationCardProps {
  redFlags: RedFlag[];
  limitations?: string[];
}

export default function ExplanationCard({ redFlags, limitations }: ExplanationCardProps) {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#303030] bg-[#181818] p-6">
        <h4 className="flex items-center gap-2 text-base font-semibold text-[#F5F5F5]">
          <Cpu className="h-4 w-4 text-[#E32636]" />
          Identified Red Flags & Why Each Indicator Matters
        </h4>
        {redFlags?.length > 0 ? (
          <div className="mt-4 space-y-3">
            {redFlags.map((rf) => (
              <ThreatIndicator key={rf.id} redFlag={rf} />
            ))}
          </div>
        ) : (
          <div className="mt-4 flex items-center gap-3 rounded-lg border border-[#303030] bg-[#111111] p-4 text-sm text-[#AEB4BE]">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[#C0C0C0]" />
            <span>No scam red flags were triggered across the detection modules.</span>
          </div>
        )}
      </div>

      {limitations && limitations.length > 0 && (
        <div className="rounded-lg border border-[#303030] bg-[#111111] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#C0C0C0]">
            <Info className="h-4 w-4 text-[#777777]" />
            Analysis Confidence & Limitations
          </div>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-[#777777]">
            {limitations.map((lim, i) => (
              <li key={i}>{lim}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
