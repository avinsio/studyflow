-- Enable Supabase Cron (pg_cron) in the dashboard and apply this migration if
-- automatic YouTube Data API imports are enabled.
create extension if not exists pg_cron;
create or replace function public.expire_youtube_metadata() returns void
language sql security definer set search_path='' as $$
 update public.study_records
 set data = data || jsonb_build_object('metadataAt',null,'metadataExpired',true,'thumbnail','')
   || case when data->>'providerTitle'='true' then jsonb_build_object('title',case when kind='course' then 'YouTube course — refresh metadata' else 'YouTube lesson — refresh metadata' end) else '{}'::jsonb end
   || case when data->>'providerDescription'='true' then jsonb_build_object('description','') else '{}'::jsonb end,
 updated_at=now()
 where data->>'metadataAt' is not null
 and left(data->>'metadataAt',10) <= to_char(now()-interval '29 days','YYYY-MM-DD');
$$;
revoke all on function public.expire_youtube_metadata() from public, anon, authenticated;
select cron.schedule('studyflow-expire-youtube-metadata','0 3 * * *','select public.expire_youtube_metadata();');
