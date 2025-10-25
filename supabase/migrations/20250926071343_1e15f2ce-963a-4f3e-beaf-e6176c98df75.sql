-- Enable pg_cron extension if not already enabled
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Schedule daily check for 7-day renewals (runs at 9:00 AM UTC every day)
SELECT cron.schedule(
  'daily-renewal-check-7-days',
  '0 9 * * *',
  $$
  SELECT
    net.http_post(
        url:='https://aqbzfbxzgaeielhmegau.supabase.co/functions/v1/check-renewals',
        headers:='{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFxYnpmYnh6Z2FlaWVsaG1lZ2F1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg1NjQxNjAsImV4cCI6MjA3NDE0MDE2MH0.Vc5Dusjrw3xNuYsylui-xRDUU6pybCsjsK2MZryUqIE"}'::jsonb,
        body:='{"type": "cron_check"}'::jsonb
    ) as request_id;
  $$
);

-- Schedule hourly check for 24-hour renewals (runs every hour)  
SELECT cron.schedule(
  'hourly-renewal-check-24-hours',
  '0 * * * *',
  $$
  SELECT
    net.http_post(
        url:='https://aqbzfbxzgaeielhmegau.supabase.co/functions/v1/check-renewals',
        headers:='{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFxYnpmYnh6Z2FlaWVsaG1lZ2F1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg1NjQxNjAsImV4cCI6MjA3NDE0MDE2MH0.Vc5Dusjrw3xNuYsylui-xRDUU6pybCsjsK2MZryUqIE"}'::jsonb,
        body:='{"type": "cron_check"}'::jsonb
    ) as request_id;
  $$
);