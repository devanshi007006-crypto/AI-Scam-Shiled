import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  subtitle: string;
  icon: LucideIcon;
  highlightRed?: boolean;
}

export default function StatCard({
  label,
  value,
  subtitle,
  icon: Icon,
  highlightRed = false,
}: StatCardProps) {
  return (
    <div
      className={`rounded-xl border bg-[#181818] p-5 transition hover:border-[#777777] ${
        highlightRed ? 'border-[#E32636]/45' : 'border-[#303030]'
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[#AEB4BE]">{label}</span>
        <Icon className={`h-4 w-4 ${highlightRed ? 'text-[#E32636]' : 'text-[#C0C0C0]'}`} />
      </div>
      <p className={`mt-2 text-3xl font-bold tabular-nums ${highlightRed ? 'text-[#E32636]' : 'text-[#F5F5F5]'}`}>
        {value}
      </p>
      <p className="mt-1 text-xs text-[#777777]">{subtitle}</p>
    </div>
  );
}
