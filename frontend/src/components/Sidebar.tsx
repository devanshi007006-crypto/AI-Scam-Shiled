import React from 'react';
import {
  ShieldAlert,
  LayoutDashboard,
  ScanSearch,
  Globe,
  MailWarning,
  History,
  Radar,
  BookOpen,
  Info,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { HealthResponse } from '../types/scam';

export type NavTab =
  | 'dashboard'
  | 'analyze'
  | 'website'
  | 'email'
  | 'history'
  | 'intelligence'
  | 'guide'
  | 'about';

const NAV_ITEMS: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'analyze', label: 'Scam Analyzer', icon: ScanSearch },
  { id: 'website', label: 'Website Checker', icon: Globe },
  { id: 'email', label: 'Email Analyzer', icon: MailWarning },
  { id: 'history', label: 'Analysis History', icon: History },
  { id: 'intelligence', label: 'Scam Intelligence', icon: Radar },
  { id: 'guide', label: 'Safety Center', icon: BookOpen },
  { id: 'about', label: 'About', icon: Info },
];

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  engineStatus: HealthResponse | null;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export default function Sidebar({
  activeTab,
  onSelectTab,
  engineStatus,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r border-[#303030] bg-[#111111] transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-[#303030] px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-[#222222] to-[#111111] ring-1 ring-[#E32636]/55 shadow-lg shadow-[#E32636]/10">
              <ShieldAlert className="h-5 w-5 text-[#E32636]" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-[#F5F5F5]">AI Scam Shield</h1>
              <p className="text-[10px] font-medium tracking-wide text-[#AEB4BE]">
                Detect. Understand. Stay Protected.
              </p>
            </div>
          </div>
          <button
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-[#AEB4BE] hover:bg-[#222222] hover:text-[#F5F5F5] lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                className={`group relative flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
                  active
                    ? 'bg-[#181818] text-[#F5F5F5] ring-1 ring-[#E32636]/50 shadow-sm'
                    : 'text-[#C0C0C0] hover:bg-[#181818]/70 hover:text-[#F5F5F5]'
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-[#E32636]" />
                )}
                <Icon
                  className={`h-4 w-4 transition-colors ${
                    active ? 'text-[#E32636]' : 'text-[#AEB4BE] group-hover:text-[#F5F5F5]'
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="m-3 rounded-lg border border-[#303030] bg-[#181818] p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#F5F5F5]">
            <ShieldCheck
              className={`h-4 w-4 ${
                engineStatus?.status === 'ok' ? 'text-[#C0C0C0]' : 'text-[#E32636]'
              }`}
            />
            <span>{engineStatus?.status === 'ok' ? 'Engine Online' : 'Connecting...'}</span>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-[#AEB4BE]">
            {engineStatus?.ai_api_configured
              ? 'Hybrid AI + Multi-Layer Heuristic Engine active.'
              : 'Local 8-Module Heuristic & NLP Engine active.'}
          </p>
          <div className="mt-2.5 border-t border-[#303030] pt-2 text-[10px] text-[#777777]">
            Zero-execution sandbox: URLs are never opened or fetched.
          </div>
        </div>
      </aside>
    </>
  );
}
