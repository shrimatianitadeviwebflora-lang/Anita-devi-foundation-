-- Run manually in the Supabase project connected to the intended deployment.
-- Prerequisites:
-- 1. Rotate exposed credentials and deploy the correct server environment.
-- 2. Enable Cron (pg_cron) and pg_net in the Supabase dashboard.
-- 3. In Vault, save a secret named META_CAPI_RETRY_SECRET with the SAME NEW
--    value as that deployment's META_CAPI_RETRY_SECRET. Never paste it here.
-- 4. Confirm the HTTPS URL below is the deployment you intend to schedule.
-- This schedules delivery of existing legitimate queued events. It creates
-- no donation, order, or synthetic conversion. Do not run against production
-- until you intend to enable its retry scheduler.

do $checks$
declare
  retry_secret text;
begin
  if not exists (select 1 from pg_extension where extname = 'pg_cron') then
    raise exception 'Enable Supabase Cron (pg_cron) before running this script';
  end if;
  if not exists (select 1 from pg_extension where extname = 'pg_net') then
    raise exception 'Enable pg_net before running this script';
  end if;
  if not exists (select 1 from pg_extension where extname = 'supabase_vault') then
    raise exception 'Enable Supabase Vault and add the retry secret first';
  end if;
  if (select count(*) from vault.decrypted_secrets where name = 'META_CAPI_RETRY_SECRET') <> 1 then
    raise exception 'Vault must contain exactly one secret named META_CAPI_RETRY_SECRET';
  end if;
  select decrypted_secret into retry_secret
    from vault.decrypted_secrets where name = 'META_CAPI_RETRY_SECRET';
  if retry_secret is null or length(retry_secret) < 32
    or retry_secret <> btrim(retry_secret) or retry_secret ~ E'[\r\n]' then
    raise exception 'Retry secret must be a long random value without surrounding whitespace or line breaks';
  end if;
end;
$checks$;

-- Re-running with the same job name updates that job for the same database
-- role; do not create additional copies with different names or roles.
select cron.schedule(
  'adf-meta-capi-retry',
  '* * * * *',
  $job$
    select net.http_post(
      url := 'https://shrimatianitadevifoundation.org/api/meta/retry',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || (
          select decrypted_secret from vault.decrypted_secrets
          where name = 'META_CAPI_RETRY_SECRET'
        )
      ),
      body := '{}'::jsonb,
      timeout_milliseconds := 25000
    );
  $job$
) as job_id;

-- A returned job_id confirms scheduling only. Check the Vercel function logs
-- for POST /api/meta/retry and HTTP 200 to verify actual HTTP execution.
-- Check Meta acceptance separately; an empty queue can also return HTTP 200.
-- To pause this job, disable it in Supabase Cron -> Jobs, or run:
-- select cron.alter_job(
--   (select jobid from cron.job where jobname = 'adf-meta-capi-retry'
--      and username = current_user), active := false
-- );
