-- Service WhatsApp Nurture Sequence (DoubleTick Public API)
-- Editable from Marketing Hub Flow Map; executed by /api/lead (Step 1 instant)
-- and /api/nurture/tick (Vercel Cron for delayed steps, respecting Dubai quiet hours).

create table if not exists public.nurture_steps (
  id uuid primary key default gen_random_uuid(),
  step_order integer not null,
  name text not null,
  enabled boolean not null default true,
  delay_minutes integer not null default 0,
  respect_quiet_hours boolean not null default true,
  window_start_hour integer not null default 8,
  window_start_minute integer not null default 30,
  window_end_hour integer not null default 20,
  window_end_minute integer not null default 30,
  template_name text not null,
  template_language text not null default 'en',
  header_type text,
  header_media_url text,
  placeholders jsonb not null default '[]'::jsonb,
  assign_agent_phone text,
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists nurture_steps_order_idx on public.nurture_steps (step_order);

create table if not exists public.nurture_runs (
  id uuid primary key default gen_random_uuid(),
  lead_event_id text,
  lead_name text not null,
  lead_phone text not null,
  lead_phone_digits text not null,
  lead_source text,
  offer_name text,
  step_id uuid not null references public.nurture_steps(id) on delete cascade,
  step_order integer not null,
  status text not null default 'pending'
    check (status in ('pending', 'sending', 'sent', 'replied', 'skipped', 'failed')),
  scheduled_for timestamptz not null,
  sent_at timestamptz,
  replied_at timestamptz,
  message_id text,
  error text,
  created_at timestamptz not null default now()
);

create index if not exists nurture_runs_due_idx
  on public.nurture_runs (status, scheduled_for)
  where status = 'pending';

create index if not exists nurture_runs_phone_idx
  on public.nurture_runs (lead_phone_digits, status);

create index if not exists nurture_runs_step_idx
  on public.nurture_runs (step_id, created_at desc);

alter table public.nurture_steps enable row level security;
alter table public.nurture_runs enable row level security;

-- Seed default 4-step Mercedes-Benz Service nurture sequence using already-approved
-- DoubleTick templates. Step 1 is enabled by default; Steps 2-4 start paused so
-- you can test and activate them from Marketing Hub's Flow Map.
insert into public.nurture_steps (
  step_order, name, enabled, delay_minutes, respect_quiet_hours,
  window_start_hour, window_start_minute, window_end_hour, window_end_minute,
  template_name, template_language, header_type, header_media_url,
  placeholders, tags
)
select * from (values
  (
    1,
    'Instant Welcome',
    true,
    0,
    false,
    8, 30, 20, 30,
    'service_first',
    'en',
    null::text,
    null::text,
    '["first_name"]'::jsonb,
    array['Service Lead']::text[]
  ),
  (
    2,
    'Brand Proof Video',
    false,
    180,
    true,
    8, 30, 20, 30,
    'concept_1_service_v3',
    'en',
    'VIDEO',
    'https://data-storage.doubletick.io/org_MxqgLUMGiq/templates/571368f4-59f5-46e0-a031-5747ae7c1b65.mp4',
    '[]'::jsonb,
    '{}'::text[]
  ),
  (
    3,
    'The Service Standard',
    false,
    1440,
    true,
    8, 30, 20, 30,
    'concept_4_the_standard_how_we_service_a_mercedes_benz',
    'en',
    'VIDEO',
    'https://data-storage.doubletick.io/org_MxqgLUMGiq/templates/8eaec03c-4819-4c22-9c94-85b5dee3383e.mp4',
    '[]'::jsonb,
    '{}'::text[]
  ),
  (
    4,
    'Why SilberArrows',
    false,
    4320,
    true,
    8, 30, 20, 30,
    'concept_6_why_choose_us_for_your_mercedes_benz_service_v2',
    'en',
    'VIDEO',
    'https://data-storage.doubletick.io/org_MxqgLUMGiq/templates/3f18162f-d8d2-47a5-a509-4f57ac2caf21.mp4',
    '[]'::jsonb,
    '{}'::text[]
  )
) as seed(
  step_order, name, enabled, delay_minutes, respect_quiet_hours,
  window_start_hour, window_start_minute, window_end_hour, window_end_minute,
  template_name, template_language, header_type, header_media_url,
  placeholders, tags
)
where not exists (select 1 from public.nurture_steps limit 1);
