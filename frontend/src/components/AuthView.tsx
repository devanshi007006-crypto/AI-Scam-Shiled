import React, { useState } from 'react';
import { ShieldAlert, LogIn, UserPlus, Loader2, Lock } from 'lucide-react';
import { supabase, isSupabaseEnabled } from '../lib/supabase';
import { ErrorState } from './ui/StatusStates';

interface AuthViewProps {
  onSuccess?: () => void;
  notice?: string;
}

export default function AuthView({ onSuccess, notice }: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  if (!isSupabaseEnabled || !supabase) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-[#303030] bg-[#181818] p-6">
        <div className="flex items-center gap-2.5">
          <Lock className="h-5 w-5 text-[#E32636]" />
          <h2 className="text-lg font-bold text-[#F5F5F5]">Supabase Auth Not Configured</h2>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[#AEB4BE]">
          Set <code className="rounded bg-[#222222] px-1.5 py-0.5 text-[#F5F5F5]">VITE_SUPABASE_URL</code> and{' '}
          <code className="rounded bg-[#222222] px-1.5 py-0.5 text-[#F5F5F5]">VITE_SUPABASE_PUBLISHABLE_KEY</code>{' '}
          in <code className="rounded bg-[#222222] px-1.5 py-0.5 text-[#F5F5F5]">frontend/.env</code> to enable user
          authentication and personal cloud history.
        </p>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || password.length < 6) {
      setError('Please enter a valid email and a password of at least 6 characters.');
      return;
    }
    setLoading(true);
    setError('');
    setInfoMsg('');

    try {
      if (mode === 'signup') {
        const { data, error: signUpErr } = await supabase!.auth.signUp({
          email: email.trim(),
          password,
        });
        if (signUpErr) throw signUpErr;
        if (data.session) {
          onSuccess?.();
        } else {
          setInfoMsg('Account created! Please check your email to confirm your address before signing in.');
        }
      } else {
        const { error: signInErr } = await supabase!.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInErr) throw signInErr;
        onSuccess?.();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-xl border border-[#303030] bg-[#181818] p-6 shadow-2xl">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#222222] ring-1 ring-[#E32636]/50">
          <ShieldAlert className="h-5 w-5 text-[#E32636]" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-[#F5F5F5]">
            {mode === 'login' ? 'Sign In to AI Scam Shield' : 'Create Analyst Account'}
          </h2>
          <p className="text-xs text-[#AEB4BE]">Detect. Understand. Stay Protected.</p>
        </div>
      </div>

      {notice && (
        <div className="mt-4 rounded-lg border border-[#E32636]/40 bg-[#B51225]/10 px-3.5 py-2.5 text-xs text-[#F5F5F5]">
          {notice}
        </div>
      )}

      <div className="mt-5 grid grid-cols-2 gap-2 rounded-lg bg-[#111111] p-1 ring-1 ring-[#303030]">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError('');
            setInfoMsg('');
          }}
          className={`rounded-md py-2 text-xs font-semibold transition ${
            mode === 'login' ? 'bg-[#E32636] text-white' : 'text-[#AEB4BE] hover:text-[#F5F5F5]'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('signup');
            setError('');
            setInfoMsg('');
          }}
          className={`rounded-md py-2 text-xs font-semibold transition ${
            mode === 'signup' ? 'bg-[#E32636] text-white' : 'text-[#AEB4BE] hover:text-[#F5F5F5]'
          }`}
        >
          Sign Up
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label className="block text-xs font-medium text-[#AEB4BE]">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="analyst@example.com"
            className="mt-1.5 w-full rounded-lg border border-[#AEB4BE]/40 bg-[#222222] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder-[#777777] focus:border-[#E32636] focus:outline-none focus:ring-1 focus:ring-[#E32636]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#AEB4BE]">Password</label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            className="mt-1.5 w-full rounded-lg border border-[#AEB4BE]/40 bg-[#222222] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder-[#777777] focus:border-[#E32636] focus:outline-none focus:ring-1 focus:ring-[#E32636]"
          />
        </div>

        <ErrorState message={error} />

        {infoMsg && (
          <div className="rounded-lg border border-[#C0C0C0]/40 bg-[#222222] px-3.5 py-2.5 text-xs text-[#F5F5F5]">
            {infoMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#E32636] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#B51225] disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : mode === 'login' ? (
            <>
              <LogIn className="h-4 w-4" />
              Sign In
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" />
              Create Account
            </>
          )}
        </button>
      </form>

      <p className="mt-4 text-[11px] leading-relaxed text-[#777777]">
        Privacy Notice: Only a short preview, risk assessment, and recommendations are saved to your private
        Supabase history—protected by Row Level Security.
      </p>
    </div>
  );
}
