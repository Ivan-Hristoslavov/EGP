-- =====================================================================
-- Client reminders: rules per treatment, and a record of what was sent
-- =====================================================================
-- Safe to run before or after the deploy. Every rule starts switched off, so
-- no email leaves until somebody turns one on in Admin > Reminders.

CREATE TABLE IF NOT EXISTS public.reminder_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  moment TEXT NOT NULL CHECK (moment IN ('before', 'after')),
  days INTEGER NOT NULL CHECK (days BETWEEN 0 AND 730),
  -- London time. Nothing may be planned for the night.
  send_time TEXT NOT NULL CHECK (send_time ~ '^(09|1[0-9]):00$'),
  -- Treatment names; empty means every treatment.
  services TEXT[] NOT NULL DEFAULT '{}',
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  is_marketing BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.reminder_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rule_id UUID NOT NULL REFERENCES public.reminder_rules(id) ON DELETE CASCADE,
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  -- Part of the key, so a moved appointment is reminded again.
  booking_date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('sending', 'sent', 'failed')),
  attempts INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  sent_at TIMESTAMPTZ,
  UNIQUE (rule_id, booking_id, booking_date)
);

CREATE INDEX IF NOT EXISTS idx_reminder_log_created_at
  ON public.reminder_log (created_at DESC);

-- Only the server (service role) may touch these tables.
ALTER TABLE public.reminder_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reminder_log ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.reminder_rules, public.reminder_log FROM anon, authenticated;

-- =====================================================================
-- Hourly check. Do this AFTER the deploy:
--   1. Set CRON_SECRET (a long random text) in the hosting settings and redeploy.
--   2. Replace PUT_CRON_SECRET_HERE below with the same text, remove the
--      leading "-- " and run it once in the SQL editor. Do not commit the secret.
-- The site decides what is due, so calling it at night sends nothing.
-- =====================================================================
-- CREATE EXTENSION IF NOT EXISTS pg_cron;
-- CREATE EXTENSION IF NOT EXISTS pg_net;
-- SELECT vault.create_secret('PUT_CRON_SECRET_HERE', 'egp_cron_secret');
-- SELECT cron.schedule('egp-reminders', '2 * * * *', $$
--   SELECT net.http_post(
--     url := 'https://www.egpaesthetics.co.uk/api/notifications/reminders',
--     headers := jsonb_build_object(
--       'Authorization', 'Bearer ' || (
--         SELECT decrypted_secret FROM vault.decrypted_secrets
--         WHERE name = 'egp_cron_secret'
--       )
--     ),
--     timeout_milliseconds := 60000
--   );
-- $$);
