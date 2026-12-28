-- Release draft. Qualify on the isolated target first, then execute only once
-- the main VoC migration is applied and the release is approved. No other tables touched.
-- Enable pg_cron in the Supabase dashboard first if it is not installed;
-- confirm the cron runner is UTC before applying. Do not silently skip scheduling.
BEGIN;
DO $$
BEGIN
 IF to_regclass('public.voc_responses') IS NULL OR to_regclass('cron.job') IS NULL THEN
  RAISE EXCEPTION 'VoC table and Supabase Cron must be available before retention is enabled';
 END IF;
 IF current_setting('cron.timezone', true) IS DISTINCT FROM 'GMT' AND current_setting('cron.timezone', true) IS DISTINCT FROM 'UTC' THEN
  RAISE EXCEPTION 'Check cron.timezone; this schedule requires UTC/GMT';
 END IF;
 IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = '974darts-voc-purge-3m') THEN
  RAISE EXCEPTION 'Existing VoC purge job; review it before rescheduling';
 END IF;
END $$;
SELECT cron.schedule('974darts-voc-purge-3m', '5 20 * * *', $purge$
 DELETE FROM public.voc_responses
 WHERE (submitted_day + interval '3 months')::date <= (now() AT TIME ZONE 'Indian/Reunion')::date;
$purge$);
COMMIT;
-- Verify: select jobid,jobname,schedule,active from cron.job where jobname='974darts-voc-purge-3m';
-- Confirm successful executions in cron.job_run_details, and zero expired rows.
-- Never disable retention as part of rolling back only the frontend.
