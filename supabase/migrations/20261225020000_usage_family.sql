-- TY 2026-12-25：「同一個家庭碼的算同一個家庭」— 每天的匿名使用摘要也看得出幾個家庭。
-- 只新增兩個可以空著的欄位，不刪、不改任何舊資料（practice_events 也不動）。
--
-- family_id / child_id 是手機用家庭碼加上自己的前綴算出來的 SHA-256（取前 128 位元），同一家每台手機都一樣。
-- 不是家庭碼，也不是 family_docs 的 family_id，對不回去。沒有家庭碼的手機不送，欄位是空的。
-- 舊版 app 送 8、10、11 或 12 個參數仍然可以，新版有家庭碼時送 14 個。

alter table public.daily_usage
  add column if not exists family_id uuid,
  add column if not exists child_id  uuid;

comment on column public.daily_usage.family_id is 'One-way number made from the family code on the phone; same on every phone of the family. Null: no family code (or an older app).';
comment on column public.daily_usage.child_id  is 'One-way number made from the family code and the child''s random synced id; same on every phone of the family. Null: no family code (or an older app).';

drop function if exists public.usage_report(uuid, uuid, date, text, integer, integer, integer, integer, integer, integer, integer, integer);

create or replace function public.usage_report(
  p_device   uuid,
  p_profile  uuid,
  p_date     date,
  p_version  text,
  p_speech   integer,
  p_story    integer,
  p_zhuyin   integer,
  p_minigame integer,
  p_english  integer default 0,
  p_taigi    integer default 0,
  p_math     integer default 0,
  p_explore  integer default 0,
  p_family   uuid default null,
  p_child    uuid default null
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
  insert into public.daily_usage as u (device_id, profile_id, usage_date, app_version, speech, story, zhuyin, minigame, english, taigi, math, explore, family_id, child_id)
  values (
    p_device, p_profile, p_date, p_version,
    least(greatest(coalesce(p_speech, 0), 0), 2000),
    least(greatest(coalesce(p_story, 0), 0), 2000),
    least(greatest(coalesce(p_zhuyin, 0), 0), 2000),
    least(greatest(coalesce(p_minigame, 0), 0), 2000),
    least(greatest(coalesce(p_english, 0), 0), 2000),
    least(greatest(coalesce(p_taigi, 0), 0), 2000),
    least(greatest(coalesce(p_math, 0), 0), 2000),
    least(greatest(coalesce(p_explore, 0), 0), 2000),
    p_family,
    p_child
  )
  on conflict (device_id, profile_id, usage_date) do update set
    app_version = coalesce(excluded.app_version, u.app_version),
    speech   = greatest(u.speech,   excluded.speech),
    story    = greatest(u.story,    excluded.story),
    zhuyin   = greatest(u.zhuyin,   excluded.zhuyin),
    minigame = greatest(u.minigame, excluded.minigame),
    english  = greatest(u.english,  excluded.english),
    taigi    = greatest(u.taigi,    excluded.taigi),
    math     = greatest(u.math,     excluded.math),
    explore  = greatest(u.explore,  excluded.explore),
    -- 停止同步後送來的是空的：留著原來那家。
    family_id = coalesce(excluded.family_id, u.family_id),
    child_id  = coalesce(excluded.child_id,  u.child_id);
end;
$$;

revoke all on function public.usage_report(uuid, uuid, date, text, integer, integer, integer, integer, integer, integer, integer, integer, uuid, uuid) from public;
grant execute on function public.usage_report(uuid, uuid, date, text, integer, integer, integer, integer, integer, integer, integer, integer, uuid, uuid) to anon;

-- 每一筆算哪一家、哪個小朋友。手機只要送過一次家庭編號，它的每一筆（包括以前的）都算那一家；
-- 換過家庭碼就算最新的那家。從來沒送過的：一台手機算一家、一個隨機小朋友編號算一個。
create or replace view analytics.usage_rows as
  select u.*,
         coalesce(f.family_id, u.device_id)  as family_key,
         coalesce(c.child_id,  u.profile_id) as child_key
    from public.daily_usage u
    left join (
      select distinct on (device_id) device_id, family_id
        from public.daily_usage where family_id is not null
       order by device_id, usage_date desc, family_id
    ) f using (device_id)
    left join (
      select distinct on (device_id, profile_id) device_id, profile_id, child_id
        from public.daily_usage where child_id is not null
       order by device_id, profile_id, usage_date desc, child_id
    ) c using (device_id, profile_id);

create or replace view analytics.usage_daily as
  select usage_date as day,
         count(distinct device_id) as devices,
         count(distinct child_key) as children,
         sum(speech) as speech, sum(story) as story, sum(zhuyin) as zhuyin, sum(minigame) as minigame,
         sum(english) as english, sum(taigi) as taigi, sum(math) as math, sum(explore) as explore,
         count(distinct family_key) as families
    from analytics.usage_rows
   group by usage_date
   order by usage_date desc;

create or replace view analytics.usage_weekly as
  select date_trunc('week', usage_date)::date as week_start,
         count(distinct device_id)  as devices,
         count(distinct child_key)  as children,
         count(distinct family_key) as families
    from analytics.usage_rows
   group by 1
   order by 1 desc;

create or replace view analytics.usage_totals as
  select count(distinct device_id) as devices,
         count(distinct child_key) as children,
         min(usage_date) as first_day,
         max(usage_date) as last_day,
         count(distinct family_key) as families
    from analytics.usage_rows;

revoke all on analytics.usage_rows, analytics.usage_daily, analytics.usage_weekly, analytics.usage_totals from public, anon, authenticated;
