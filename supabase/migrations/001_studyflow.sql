begin;
create table if not exists public.profiles(
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  timezone text not null default 'UTC',
  updated_at timestamptz not null default now()
);
create table if not exists public.study_records(
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  id uuid not null,
  kind text not null check(kind in ('path','course','module','lesson','resource','progress','note','bookmark','session','flashcard','category','preference')),
  parent_id uuid,
  data jsonb not null check(jsonb_typeof(data)='object' and octet_length(data::text)<=1048576),
  updated_at timestamptz not null,
  deleted boolean not null default false,
  primary key(user_id,id),
  check (parent_id is null or parent_id<>id)
);
create index if not exists study_records_kind_idx on public.study_records(user_id,kind);
create index if not exists study_records_parent_idx on public.study_records(user_id,parent_id);
create index if not exists study_records_timestamp_idx on public.study_records(user_id,updated_at);
-- Optional personal-only mode. Admins configure this table via the SQL editor.
create table if not exists public.studyflow_access (
  singleton boolean primary key default true check(singleton),
  restricted boolean not null default false,
  allowed_emails text[] not null default '{}'
);
insert into public.studyflow_access(singleton) values(true) on conflict do nothing;
alter table public.studyflow_access enable row level security;
revoke all on public.studyflow_access from anon, authenticated;
create or replace function public.studyflow_allowed() returns boolean
language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and exists(
 select 1 from public.studyflow_access a where not a.restricted or
 exists(select 1 from auth.users u where u.id=auth.uid() and u.email_confirmed_at is not null and lower(u.email)=any(a.allowed_emails)))
$$;
revoke all on function public.studyflow_allowed() from public, anon;
grant execute on function public.studyflow_allowed() to authenticated;
alter table public.profiles enable row level security;
alter table public.study_records enable row level security;
create policy profiles_owner on public.profiles for all to authenticated using ((select auth.uid())=user_id and (select public.studyflow_allowed())) with check ((select auth.uid())=user_id and (select public.studyflow_allowed()));
create policy records_owner on public.study_records for all to authenticated using ((select auth.uid())=user_id and (select public.studyflow_allowed())) with check ((select auth.uid())=user_id and (select public.studyflow_allowed()));
revoke all on public.study_records, public.profiles from anon;
grant select, insert, update, delete on public.study_records, public.profiles to authenticated;
-- Invoker rights and RLS apply. The client cannot supply an owner ID.
create or replace function public.sync_study_records(changes jsonb) returns void
language plpgsql security invoker set search_path='' as $$
declare item jsonb;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 if jsonb_typeof(changes)<>'array' or jsonb_array_length(changes)>100 then raise exception 'Invalid batch'; end if;
 for item in select * from jsonb_array_elements(changes) loop
  insert into public.study_records(user_id,id,kind,parent_id,data,updated_at,deleted)
  values(auth.uid(),(item->>'id')::uuid,item->>'kind',(item->>'parent_id')::uuid,item->'data',(item->>'updated_at')::timestamptz,coalesce((item->>'deleted')::boolean,false))
  on conflict(user_id,id) do update set kind=excluded.kind,parent_id=excluded.parent_id,data=excluded.data,updated_at=excluded.updated_at,deleted=excluded.deleted
  where excluded.updated_at>study_records.updated_at;
 end loop;
end; $$;
revoke all on function public.sync_study_records(jsonb) from public, anon;
grant execute on function public.sync_study_records(jsonb) to authenticated;
commit;
