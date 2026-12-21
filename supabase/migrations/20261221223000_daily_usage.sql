-- 記錄有多少人在用 app：每台手機、每個小朋友、每天只有一筆摘要。
-- TY 2026-12-21：「不用送每題的細節」。所以 app 不再送 practice_events（舊的 77 筆和那張表留著不動）。
--
-- daily_usage 一筆 = 隨機裝置編號 + 隨機小朋友編號 + 日期 + app 版本 + 四類各做了幾題。
-- 沒有名字、沒有說的話、沒有錄音、沒有幾點幾分。同一天再送就更新同一筆（數字只會變大）。
--
-- 安全設計（跟 family_sync 一樣）：表格開 RLS、沒有 policy，anon 不能直接讀寫；
-- 只能呼叫 usage_report() 寫自己那一筆，看不到任何人的資料。

create table if not exists public.daily_usage (
  device_id   uuid    not null,
  profile_id  uuid    not null,
  usage_date  date    not null check (usage_date >= '2026-01-01' and usage_date <= '2100-01-01'),
  app_version text    check (app_version is null or char_length(app_version) between 1 and 32),
  speech      integer not null default 0 check (speech   between 0 and 2000),
  story       integer not null default 0 check (story    between 0 and 2000),
  zhuyin      integer not null default 0 check (zhuyin   between 0 and 2000),
  minigame    integer not null default 0 check (minigame between 0 and 2000),
  primary key (device_id, profile_id, usage_date)
);

comment on table public.daily_usage is
  'One row per random device id / random child id / day: app version and how many items of each kind. No names, no audio, no time of day. anon writes only through usage_report().';

alter table public.daily_usage enable row level security;
revoke all on public.daily_usage from anon, authenticated;

create or replace function public.usage_report(
  p_device   uuid,
  p_profile  uuid,
  p_date     date,
  p_version  text,
  p_speech   integer,
  p_story    integer,
  p_zhuyin   integer,
  p_minigame integer
) returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  today date := (now() at time zone 'Asia/Taipei')::date;
begin
  if p_device is null or p_profile is null or p_date is null then
    raise exception 'missing id or date';
  end if;
  if p_date < today - 7 or p_date > today + 1 then
    raise exception 'date out of range';
  end if;
  if p_version is not null and char_length(p_version) not between 1 and 32 then
    raise exception 'bad version';
  end if;
  insert into public.daily_usage as u (device_id, profile_id, usage_date, app_version, speech, story, zhuyin, minigame)
  values (
    p_device, p_profile, p_date, p_version,
    least(greatest(coalesce(p_speech, 0), 0), 2000),
    least(greatest(coalesce(p_story, 0), 0), 2000),
    least(greatest(coalesce(p_zhuyin, 0), 0), 2000),
    least(greatest(coalesce(p_minigame, 0), 0), 2000)
  )
  on conflict (device_id, profile_id, usage_date) do update set
    app_version = coalesce(excluded.app_version, u.app_version),
    speech   = greatest(u.speech,   excluded.speech),
    story    = greatest(u.story,    excluded.story),
    zhuyin   = greatest(u.zhuyin,   excluded.zhuyin),
    minigame = greatest(u.minigame, excluded.minigame);
end;
$$;

revoke all on function public.usage_report(uuid, uuid, date, text, integer, integer, integer, integer) from public;
grant execute on function public.usage_report(uuid, uuid, date, text, integer, integer, integer, integer) to anon;

-- 給 TY 看的數字（只有後台看得到，anon 看不到）。
create or replace view analytics.usage_daily as
  select usage_date as day,
         count(distinct device_id)  as devices,
         count(distinct profile_id) as children,
         sum(speech) as speech, sum(story) as story, sum(zhuyin) as zhuyin, sum(minigame) as minigame
    from public.daily_usage
   group by usage_date
   order by usage_date desc;

create or replace view analytics.usage_weekly as
  select date_trunc('week', usage_date)::date as week_start,
         count(distinct device_id)  as devices,
         count(distinct profile_id) as children
    from public.daily_usage
   group by 1
   order by 1 desc;

create or replace view analytics.usage_totals as
  select count(distinct device_id)  as devices,
         count(distinct profile_id) as children,
         min(usage_date) as first_day,
         max(usage_date) as last_day
    from public.daily_usage;

revoke all on analytics.usage_daily, analytics.usage_weekly, analytics.usage_totals from public, anon, authenticated;
