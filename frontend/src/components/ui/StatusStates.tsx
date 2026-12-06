import React from 'react';
import { Loader2, AlertCircle, ShieldCheck } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export function LoadingState({ message = 'Running multi-layer threat analysis...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-[#303030] bg-[#181818] py-12 text-center">
      <Loader2 className="h-8 w-8 animate-spin text-[#E32636]" />
      <p className="mt-3 text-sm font-medium text-[#F5F5F5]">{message}</p>
      <p className="mt-1 text-xs text-[#777777]">Inspecting language, social engineering & URL patterns</p>
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div className="flex items-center gap-2.5 rounded-lg border border-[#E32636]/60 bg-[#B51225]/15 px-4 py-3 text-xs text-[#F5F5F5]">
      <AlertCircle className="h-4 w-4 shrink-0 text-[#E32636]" />
      <span>{message}</span>
    </div>
  );
}

export function EmptyState({
  icon: Icon = ShieldCheck,
  title,
  description,
}: {
  icon?: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#303030] bg-[#111111] py-12 px-4 text-center">
      <Icon className="h-9 w-9 text-[#777777]" />
      <p className="mt-3 text-sm font-semibold text-[#F5F5F5]">{title}</p>
      <p className="mt-1 max-w-md text-xs text-[#AEB4BE]">{description}</p>
    </div>
  );
}
