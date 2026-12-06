-- AI Scam Shield: Supabase PostgreSQL Schema & Row Level Security
-- Run this script in your Supabase Project -> SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.analysis_history (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    submitted_content_type text not null,
    submitted_content_preview text not null,
    risk_score integer not null check (risk_score >= 0 and risk_score <= 100),
    risk_level text not null check (risk_level in ('LOW', 'MODERATE', 'HIGH', 'CRITICAL')),
    detected_category text not null,
    local_analysis jsonb not null,
    gemini_analysis jsonb,
    combined_explanation text not null,
    recommendations jsonb not null default '[]'::jsonb,
    created_at timestamptz not null default now()
);

create index if not exists idx_analysis_history_user_created
    on public.analysis_history (user_id, created_at desc);

create index if not exists idx_analysis_history_user_risk
    on public.analysis_history (user_id, risk_level);

alter table public.analysis_history enable row level security;

drop policy if exists "Users can view own analyses" on public.analysis_history;
create policy "Users can view own analyses"
    on public.analysis_history
    for select
    using (auth.uid() = user_id);

drop policy if exists "Users can insert own analyses" on public.analysis_history;
create policy "Users can insert own analyses"
    on public.analysis_history
    for insert
    with check (auth.uid() = user_id);

drop policy if exists "Users can delete own analyses" on public.analysis_history;
create policy "Users can delete own analyses"
    on public.analysis_history
    for delete
    using (auth.uid() = user_id);
