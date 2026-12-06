import { supabase } from '../lib/supabase';
import type {
  AnalysisResult,
  DashboardStats,
  HealthResponse,
  HistoryItem,
  UrlFinding,
} from '../types/scam';

const rawApiBase = (import.meta.env.API_BASE_URL_1 as string | undefined)
  ?.trim()
  .replace(/\/+$/, '');
const API_BASE = rawApiBase
  ? rawApiBase.endsWith('/api')
    ? rawApiBase
    : `${rawApiBase}/api`
  : '/api';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let authHeader: Record<string, string> = {};
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (token) {
      authHeader = { Authorization: `Bearer ${token}` };
    }
  }

  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...authHeader,
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const err = await res.json();
      if (err.detail) {
        message = Array.isArray(err.detail)
          ? err.detail.map((d: { msg: string }) => d.msg).join(', ')
          : err.detail;
      }
    } catch {
      // ignore JSON parse failure
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

export const api = {
  health: () => request<HealthResponse>('/health'),
  analyze: (payload: {
    content: string;
    context_type?: string;
    sender_info?: string | null;
    save_history?: boolean;
  }) =>
    request<AnalysisResult>('/analyze', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  analyzeEmail: (payload: {
    sender_email?: string | null;
    sender_display_name?: string | null;
    subject?: string | null;
    body: string;
    urls?: string[] | null;
    save_history?: boolean;
  }) =>
    request<AnalysisResult>('/analyze-email', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  checkUrl: (payload: { url: string; save_history?: boolean }) =>
    request<UrlFinding>('/check-url', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getHistory: (limit = 100) => request<HistoryItem[]>(`/history?limit=${limit}`),
  getHistoryItem: (id: string) => request<HistoryItem>(`/history/${id}`),
  deleteHistoryItem: (id: string) =>
    request<{ deleted: boolean; id: string }>(`/history/${id}`, {
      method: 'DELETE',
    }),
  getStats: () => request<DashboardStats>('/stats'),
};
