import React from 'react';
import { ShieldAlert } from 'lucide-react';
import type { RiskLevel } from '../../types/scam';

const BADGE_CLASSES: Record<RiskLevel, string> = {
  LOW: 'bg-[#222222] text-[#C0C0C0] ring-[#C0C0C0]/40',
  MODERATE: 'bg-[#222222] text-[#F5F5F5] ring-[#E32636]/60',
  HIGH: 'bg-[#E32636]/15 text-[#E32636] ring-[#E32636]/60',
  CRITICAL: 'bg-[#B51225]/30 text-[#F5F5F5] ring-[#E32636]',
};

interface RiskBadgeProps {
  level: RiskLevel;
  score?: number;
  showIcon?: boolean;
}

export default function RiskBadge({ level, score, showIcon = true }: RiskBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wide ring-1 ${
        BADGE_CLASSES[level] || BADGE_CLASSES.MODERATE
      }`}
    >
      {showIcon && <ShieldAlert className="h-3.5 w-3.5" />}
      <span>{level}</span>
      {typeof score === 'number' && <span className="font-mono">({score}/100)</span>}
    </span>
  );
}
