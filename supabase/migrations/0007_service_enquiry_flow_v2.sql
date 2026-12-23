-- =============================================================================
-- Migration 0007: 4-step Service Enquiry WhatsApp Nurture Flow (v2)
-- =============================================================================
-- Replaces the legacy 6-step video sequence with the streamlined 4-step
-- UTILITY-template flow:
--   1. Instant welcome              (0m, 24/7, service_enquiry_welcome)
--   2. Facility and location guide  (+15m, Mon-Sat 08:00-18:00, MANDATORY even if customer replies,
--                                    DOCUMENT: SilberArrows-Facility-Guide.pdf, service_enquiry_facility_guide)
--   3. Follow-up                    (Next working day, Mon-Sat 08:00-18:00, stops on reply, service_enquiry_followup)
--   4. Final follow-up              (Day 5 / +7200m, Mon-Sat 08:00-18:00, stops on reply, service_enquiry_final_followup)
--
-- All steps start paused (`enabled = false`) until approved to go live.
-- =============================================================================

-- Remove unused legacy steps 5 and 6 (if no nurture_runs reference them)
delete from public.nurture_steps
where step_order in (5, 6);

-- Update Step 1 in-place to preserve FK references from historical nurture_runs
update public.nurture_steps
set
  name = 'Instant Welcome',
  enabled = false,
  mandatory = false,
  delay_minutes = 0,
  respect_quiet_hours = false,
  window_start_hour = 8,
  window_start_minute = 0,
  window_end_hour = 18,
  window_end_minute = 0,
  template_name = 'service_enquiry_welcome',
  template_language = 'en',
  header_type = null,
  header_media_url = null,
  placeholders = '["first_name"]'::jsonb,
  tags = '["Service Lead"]'::jsonb
where step_order = 1;

-- Update Step 2: +15 min, Mon-Sat 08:00-18:00, MANDATORY (sends even if customer replies)
update public.nurture_steps
set
  name = 'Facility & Location Guide',
  enabled = false,
  mandatory = true,
  delay_minutes = 15,
  respect_quiet_hours = true,
  window_start_hour = 8,
  window_start_minute = 0,
  window_end_hour = 18,
  window_end_minute = 0,
  template_name = 'service_enquiry_facility_guide',
  template_language = 'en',
  header_type = 'DOCUMENT',
  header_media_url = 'https://mercedes-benz.silberarrows.com/docs/Facility-Guide.pdf',
  placeholders = '[]'::jsonb,
  tags = '[]'::jsonb
where step_order = 2;

-- Update Step 3: Next working day, Mon-Sat 08:00-18:00, stops on customer reply
update public.nurture_steps
set
  name = 'Next Working Day Follow-up',
  enabled = false,
  mandatory = false,
  delay_minutes = 1440,
  respect_quiet_hours = true,
  window_start_hour = 8,
  window_start_minute = 0,
  window_end_hour = 18,
  window_end_minute = 0,
  template_name = 'service_enquiry_followup',
  template_language = 'en',
  header_type = null,
  header_media_url = null,
  placeholders = '["first_name"]'::jsonb,
  tags = '[]'::jsonb
where step_order = 3;

-- Update Step 4: Day 5 final follow-up, Mon-Sat 08:00-18:00, stops on customer reply
update public.nurture_steps
set
  name = 'Final Follow-up (Day 5)',
  enabled = false,
  mandatory = false,
  delay_minutes = 7200,
  respect_quiet_hours = true,
  window_start_hour = 8,
  window_start_minute = 0,
  window_end_hour = 18,
  window_end_minute = 0,
  template_name = 'service_enquiry_final_followup',
  template_language = 'en',
  header_type = null,
  header_media_url = null,
  placeholders = '["first_name"]'::jsonb,
  tags = '[]'::jsonb
where step_order = 4;
