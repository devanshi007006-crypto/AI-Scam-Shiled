import React from 'react';
import { Menu, ShieldCheck, User, LogOut, LogIn } from 'lucide-react';
import type { HealthResponse } from '../../types/scam';

interface TopbarProps {
  title: string;
  subtitle: string;
  engineStatus: HealthResponse | null;
  userEmail?: string | null;
  supabaseEnabled?: boolean;
  onOpenMobile: () => void;
  onOpenAuth?: () => void;
  onSignOut?: () => void;
}

export default function Topbar({
  title,
  subtitle,
  engineStatus,
  userEmail,
  supabaseEnabled,
  onOpenMobile,
  onOpenAuth,
  onSignOut,
}: TopbarProps) {
  const isOnline = engineStatus?.status === 'ok';

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#303030] bg-[#111111]/95 px-4 py-3.5 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobile}
          className="rounded-lg border border-[#303030] bg-[#181818] p-2 text-[#C0C0C0] hover:border-[#E32636]/50 hover:text-[#F5F5F5] lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-base font-bold tracking-tight text-[#F5F5F5] sm:text-lg">{title}</h1>
          <p className="text-[11px] text-[#AEB4BE] sm:text-xs">{subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <div className="hidden items-center gap-2 rounded-lg border border-[#303030] bg-[#181818] px-3 py-1.5 md:flex">
          <span className={`h-2 w-2 rounded-full ${isOnline ? 'bg-[#C0C0C0]' : 'bg-[#E32636]'}`} />
          <ShieldCheck className="h-3.5 w-3.5 text-[#AEB4BE]" />
          <span className="text-[11px] font-medium text-[#C0C0C0]">
            {isOnline
              ? engineStatus?.vertex_ai_configured
                ? 'Local + Vertex AI'
                : 'Local Heuristic Engine'
              : 'Engine Offline'}
          </span>
        </div>

        {supabaseEnabled ? (
          userEmail ? (
            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-2 rounded-lg border border-[#303030] bg-[#181818] px-3 py-1.5 sm:flex">
                <User className="h-3.5 w-3.5 text-[#E32636]" />
                <span className="max-w-[150px] truncate text-[11px] font-medium text-[#F5F5F5]">
                  {userEmail}
                </span>
              </div>
              <button
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#303030] bg-[#181818] px-3 py-1.5 text-[11px] font-semibold text-[#C0C0C0] transition hover:border-[#E32636]/60 hover:text-[#F5F5F5]"
                title="Sign out"
              >
                <LogOut className="h-3.5 w-3.5 text-[#E32636]" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#E32636] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#B51225]"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign In</span>
            </button>
          )
        ) : (
          <div className="flex items-center gap-2 rounded-lg border border-[#303030] bg-[#181818] px-3 py-1.5">
            <User className="h-3.5 w-3.5 text-[#AEB4BE]" />
            <span className="text-[11px] font-medium text-[#AEB4BE]">Local Analyst</span>
          </div>
        )}
      </div>
    </header>
  );
}
