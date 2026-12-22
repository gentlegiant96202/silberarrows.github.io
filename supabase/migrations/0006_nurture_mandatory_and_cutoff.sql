-- Add mandatory flag (steps that still send even if the customer replies, e.g. +5m Location Guide PDF)
-- and set Dubai quiet-hours cutoff to 08:00 – 18:00 (8 AM to 6 PM).

alter table public.nurture_steps
  add column if not exists mandatory boolean not null default false;

alter table public.nurture_steps
  alter column window_start_hour set default 8,
  alter column window_start_minute set default 0,
  alter column window_end_hour set default 18,
  alter column window_end_minute set default 0;

-- Update all existing steps to the 08:00 – 18:00 Dubai cutoff window
update public.nurture_steps
set
  window_start_hour = 8,
  window_start_minute = 0,
  window_end_hour = 18,
  window_end_minute = 0,
  updated_at = now();

-- Insert mandatory Step 2 (Location & Facility Guide PDF, +5 min) if not already present
do $$
begin
  if not exists (
    select 1 from public.nurture_steps where name = 'Location & Facility Guide'
  ) then
    -- Shift existing steps >= 2 up by 1 (in descending order to satisfy unique step_order)
    update public.nurture_steps set step_order = step_order + 100 where step_order >= 2;
    update public.nurture_steps set step_order = step_order - 99 where step_order >= 102;

    insert into public.nurture_steps (
      step_order, name, enabled, mandatory, delay_minutes,
      respect_quiet_hours, window_start_hour, window_start_minute, window_end_hour, window_end_minute,
      template_name, template_language, header_type, header_media_url, placeholders, tags
    ) values (
      2,
      'Location & Facility Guide',
      false,
      true,
      5,
      false,
      8, 0, 18, 0,
      'service_location_guide',
      'en',
      'DOCUMENT',
      'https://mercedes-benz.silberarrows.com/docs/SilberArrows-Location-Guide.pdf',
      '["first_name"]'::jsonb,
      array[]::text[]
    );
  end if;
end $$;
