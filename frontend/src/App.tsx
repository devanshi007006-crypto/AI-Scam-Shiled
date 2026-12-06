import React, { useEffect, useState, useCallback } from 'react';
import type { Session } from '@supabase/supabase-js';
import { api } from './api/client';
import { supabase, isSupabaseEnabled } from './lib/supabase';
import type { AnalysisResult, DashboardStats, HealthResponse, HistoryItem } from './types/scam';
import Sidebar, { type NavTab } from './components/Sidebar';
import Topbar from './components/ui/Topbar';
import Dashboard from './components/Dashboard';
import ScamAnalyzer from './components/ScamAnalyzer';
import WebsiteChecker from './components/WebsiteChecker';
import EmailAnalyzer from './components/EmailAnalyzer';
import HistoryView from './components/HistoryView';
import ScamIntelligence from './components/ScamIntelligence';
import SafetyGuide from './components/SafetyGuide';
import AboutView from './components/AboutView';
import AuthView from './components/AuthView';

const PAGE_META: Record<NavTab, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Security Command Center',
    subtitle: 'Real-time threat telemetry, quick analysis & activity overview',
  },
  analyze: {
    title: 'Scam Analyzer',
    subtitle: 'Multi-layer NLP & heuristic inspection for messages, offers & DMs',
  },
  website: {
    title: 'Website Safety Checker',
    subtitle: 'Zero-execution URL parsing, lookalike & shortener inspection',
  },
  email: {
    title: 'Email Security Analyzer',
    subtitle: 'Inspect sender spoofing, subject urgency & credential phishing',
  },
  history: {
    title: 'Analysis History',
    subtitle: 'Search, filter, sort & revisit your persisted threat reports',
  },
  intelligence: {
    title: 'Scam Intelligence',
    subtitle: 'Threat pattern reference & local history category counts',
  },
  guide: {
    title: 'Digital Safety Center',
    subtitle: 'Cybersecurity prevention guides, incident response & awareness quiz',
  },
  about: {
    title: 'About AI Scam Shield',
    subtitle: 'Hybrid detection architecture & privacy guarantees',
  },
};

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [engineStatus, setEngineStatus] = useState<HealthResponse | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [activeResult, setActiveResult] = useState<AnalysisResult | null>(null);
  const [selectedHistoryItem, setSelectedHistoryItem] = useState<HistoryItem | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authNotice, setAuthNotice] = useState('');

  const refreshData = useCallback(async () => {
    if (isSupabaseEnabled && !session) {
      setStats(null);
      setHistory([]);
      return;
    }
    try {
      const [statsRes, histRes] = await Promise.all([api.getStats(), api.getHistory()]);
      setStats(statsRes);
      setHistory(histRes);
    } catch {
      // handled gracefully in individual views
    }
  }, [session]);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    api
      .health()
      .then(setEngineStatus)
      .catch(() =>
        setEngineStatus({
          status: 'offline',
          service: 'AI Scam Shield',
          ai_api_configured: false,
          engine_mode: 'offline',
        })
      );
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const handleSignOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
      setSession(null);
      setStats(null);
      setHistory([]);
      setSelectedHistoryItem(null);
    }
  };

  const handleAnalysisComplete = (result: AnalysisResult) => {
    setActiveResult(result);
    setActiveTab('analyze');
    refreshData();
  };

  const handleOpenHistoryItem = (item: HistoryItem) => {
    setSelectedHistoryItem(item);
    setActiveTab('history');
  };

  const meta = PAGE_META[activeTab];
  const isAuthenticated = !isSupabaseEnabled || Boolean(session);
  const requiresAuthForHistory = isSupabaseEnabled && !session;
  const openAuthPrompt = (msg = 'Sign in or create an account to run scam, URL, and email analyses.') => {
    setAuthNotice(msg);
    setShowAuthModal(true);
  };

  return (
    <div className="flex min-h-screen bg-[#090909] text-[#F5F5F5]">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setShowAuthModal(false);
          setActiveTab(tab);
        }}
        engineStatus={engineStatus}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          title={showAuthModal ? 'Analyst Authentication' : meta.title}
          subtitle={
            showAuthModal
              ? 'Sign in or create an account to save private history in Supabase'
              : meta.subtitle
          }
          engineStatus={engineStatus}
          userEmail={session?.user?.email}
          supabaseEnabled={isSupabaseEnabled}
          onOpenMobile={() => setMobileOpen(true)}
          onOpenAuth={() => {
            setAuthNotice('');
            setShowAuthModal(true);
          }}
          onSignOut={handleSignOut}
        />

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {showAuthModal ? (
            <AuthView
              notice={authNotice || undefined}
              onSuccess={() => {
                setAuthNotice('');
                setShowAuthModal(false);
              }}
            />
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <Dashboard
                  stats={stats}
                  history={history}
                  isAuthenticated={isAuthenticated}
                  onRequireAuth={() => openAuthPrompt()}
                  onNavigate={setActiveTab}
                  onAnalysisComplete={handleAnalysisComplete}
                  onOpenHistoryItem={handleOpenHistoryItem}
                />
              )}

              {activeTab === 'analyze' && (
                <ScamAnalyzer
                  activeResult={activeResult}
                  isAuthenticated={isAuthenticated}
                  onRequireAuth={() => openAuthPrompt()}
                  onResult={(res) => {
                    setActiveResult(res);
                    refreshData();
                  }}
                />
              )}

              {activeTab === 'website' && (
                <WebsiteChecker
                  isAuthenticated={isAuthenticated}
                  onRequireAuth={() => openAuthPrompt()}
                  onSavedHistory={refreshData}
                />
              )}

              {activeTab === 'email' && (
                <EmailAnalyzer
                  isAuthenticated={isAuthenticated}
                  onRequireAuth={() => openAuthPrompt()}
                  onSavedHistory={refreshData}
                />
              )}

              {activeTab === 'history' &&
                (requiresAuthForHistory ? (
                  <AuthView
                    notice="Sign in to view, manage, and delete your private Supabase analysis history."
                    onSuccess={refreshData}
                  />
                ) : (
                  <HistoryView
                    items={history}
                    onRefresh={refreshData}
                    selectedItem={selectedHistoryItem}
                    onSelectItem={setSelectedHistoryItem}
                  />
                ))}

              {activeTab === 'intelligence' && <ScamIntelligence stats={stats} />}

              {activeTab === 'guide' && <SafetyGuide />}

              {activeTab === 'about' && <AboutView />}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
