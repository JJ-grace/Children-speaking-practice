-- TY 2026-12-24：「一起加」— 每天的匿名使用摘要也算小小探險家做了幾題。
-- 只加一個數字欄位，跟其他幾類一樣：沒有名字、沒有說的話、沒有每題細節。
-- 舊版 app 送 8、10 或 11 個參數仍然可以（p_explore 預設 0），新版送 12 個。

alter table public.daily_usage
  add column if not exists explore integer not null default 0 check (explore between 0 and 2000);

drop function if exists public.usage_report(uuid, uuid, date, text, integer, integer, integer, integer, integer, integer, integer);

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
  p_explore  integer default 0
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
  insert into public.daily_usage as u (device_id, profile_id, usage_date, app_version, speech, story, zhuyin, minigame, english, taigi, math, explore)
  values (
    p_device, p_profile, p_date, p_version,
    least(greatest(coalesce(p_speech, 0), 0), 2000),
    least(greatest(coalesce(p_story, 0), 0), 2000),
    least(greatest(coalesce(p_zhuyin, 0), 0), 2000),
    least(greatest(coalesce(p_minigame, 0), 0), 2000),
    least(greatest(coalesce(p_english, 0), 0), 2000),
    least(greatest(coalesce(p_taigi, 0), 0), 2000),
    least(greatest(coalesce(p_math, 0), 0), 2000),
    least(greatest(coalesce(p_explore, 0), 0), 2000)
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
    explore  = greatest(u.explore,  excluded.explore);
end;
$$;

revoke all on function public.usage_report(uuid, uuid, date, text, integer, integer, integer, integer, integer, integer, integer, integer) from public;
grant execute on function public.usage_report(uuid, uuid, date, text, integer, integer, integer, integer, integer, integer, integer, integer) to anon;

create or replace view analytics.usage_daily as
  select usage_date as day,
         count(distinct device_id)  as devices,
         count(distinct profile_id) as children,
         sum(speech) as speech, sum(story) as story, sum(zhuyin) as zhuyin, sum(minigame) as minigame,
         sum(english) as english, sum(taigi) as taigi, sum(math) as math, sum(explore) as explore
    from public.daily_usage
   group by usage_date
   order by usage_date desc;

revoke all on analytics.usage_daily from public, anon, authenticated;
