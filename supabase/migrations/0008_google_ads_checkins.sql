-- Google Ads Check-In Snapshots: point-in-time frozen metrics, notes,
-- change tags, and screenshot attachments stored in Supabase Storage
-- (`google-ads-snapshots` private bucket).

create extension if not exists "pgcrypto";

create table if not exists public.google_ads_checkins (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  notes        text not null default '',
  changes_made text[] not null default '{}',
  range_label  text,
  start_date   date,
  end_date     date,
  captured_at  timestamptz not null default now(),
  metrics      jsonb not null default '{}'::jsonb,
  attachments  jsonb not null default '[]'::jsonb,
  created_at   timestamptz not null default now()
);

create index if not exists google_ads_checkins_captured_at_idx
  on public.google_ads_checkins (captured_at desc);

-- Locked down: server-side API routes access via service-role key (bypasses RLS).
alter table public.google_ads_checkins enable row level security;
