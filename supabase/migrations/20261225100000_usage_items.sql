-- 每題累計：每個小朋友每一題做過幾次、第一次就答對幾次（TY 2026-12-25，兩種做法選「1. 每題記累計」）。
-- 用來算各單元的覆蓋率（做過的不同題目 ÷ 題庫）和哪些題目常答錯。
-- 只新增一張表、一個函式和五個查詢用的 view，不刪、不改任何舊資料和舊函式。
--
-- 一筆 = 一台手機的一個小朋友的一個單元。items 是 { "題目": [做過, 第一次就答對, 分組] }，
-- 只有累計，沒有每一次作答的紀錄、沒有說的話、沒有幾點幾分。[0, 0] 是開始計算以前就看過，或問了但沒聽到回答。
-- 分組是「難度.類別」，例如 2.nature；0 表示那個單元不分難度；- 表示題目已經拿掉。
-- bank 是那個單元現在每個分組有幾題（手機送的，跟著 app 的題庫走）。
--
-- 手機送的是自己到現在的總數，不是新增幾次，資料庫留比較大的：同一份送兩次不會多算。
-- 兩台手機各有自己的一筆，查的時候才加起來。

create table if not exists public.usage_items (
  device_id  uuid  not null,
  profile_id uuid  not null,
  unit       text  not null check (unit ~ '^[a-z]{2,12}$'),
  items      jsonb not null default '{}'::jsonb check (jsonb_typeof(items) = 'object'),
  bank       jsonb not null default '{}'::jsonb check (jsonb_typeof(bank) = 'object'),
  updated_on date  not null,
  primary key (device_id, profile_id, unit)
);

comment on table public.usage_items is
  'Running totals per question: one row per random device id / random child id / unit. items = {question: [answered, right at the first answer, part]}. No single answers, no names, no audio, no time of day. anon writes only through usage_items_report().';

alter table public.usage_items enable row level security;
revoke all on public.usage_items from anon, authenticated;

create or replace function public.usage_items_report(
  p_device  uuid,
  p_profile uuid,
  p_items   jsonb,
  p_bank    jsonb default '{}'::jsonb
) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := (now() at time zone 'Asia/Taipei')::date;
  one record;
  clean jsonb;
  sizes jsonb;
begin
  if p_device is null or p_profile is null or p_items is null
     or jsonb_typeof(p_items) <> 'object' or jsonb_typeof(coalesce(p_bank, '{}'::jsonb)) <> 'object'
     or octet_length(p_items::text) > 100000 or octet_length(p_bank::text) > 20000 then
    raise exception 'bad input';
  end if;
  -- 只收已經送過每天那一筆的手機和小朋友（那張表一天最多 2000 筆）。
  if not exists (select 1 from public.daily_usage d where d.device_id = p_device and d.profile_id = p_profile) then
    raise exception 'unknown device';
  end if;
  -- 上限：這張表 200 MB，整個資料庫 450 MB（免費方案 500 MB 滿了會變成只能讀）。放不下時手機自己留著。
  if pg_catalog.pg_total_relation_size('public.usage_items') > 200000000
     or pg_catalog.pg_database_size(pg_catalog.current_database()) > 450000000 then
    raise exception 'full';
  end if;

  for one in select e.key as unit, e.value as items from jsonb_each(p_items) e order by e.key loop
    if one.unit !~ '^[a-z]{2,12}$' or jsonb_typeof(one.items) <> 'object' then
      raise exception 'bad unit';
    end if;

    -- 只留得住的樣子：題目 60 字以內，兩個數字 0 到 100000，答對不會比做過多。
    select coalesce(jsonb_object_agg(q.id, jsonb_build_array(q.answered, least(q.answered, q.was_right), q.part)), '{}'::jsonb) into clean
    from (
      select e.key as id,
             least(greatest((e.value ->> 0)::numeric, 0), 100000)::integer as answered,
             least(greatest((e.value ->> 1)::numeric, 0), 100000)::integer as was_right,
             case when e.value ->> 2 ~ '^[0-9][.][a-z0-9]{1,16}$' then e.value ->> 2 else '-' end as part
      from jsonb_each(one.items) e
      where char_length(e.key) between 1 and 60 and jsonb_typeof(e.value) = 'array'
        and jsonb_typeof(e.value -> 0) = 'number' and jsonb_typeof(e.value -> 1) = 'number'
    ) q;

    select coalesce(jsonb_object_agg(e.key, least(greatest((e.value #>> '{}')::numeric, 0), 100000)::integer), '{}'::jsonb) into sizes
    from jsonb_each(case when jsonb_typeof(p_bank -> one.unit) = 'object' then p_bank -> one.unit else '{}'::jsonb end) e
    where e.key ~ '^[0-9][.][a-z0-9]{1,16}$' and jsonb_typeof(e.value) = 'number';

    insert into public.usage_items as u (device_id, profile_id, unit, items, bank, updated_on)
    values (p_device, p_profile, one.unit, clean, sizes, today)
    on conflict (device_id, profile_id, unit) do update set
      -- 新的蓋過舊的，但兩個數字只會變大。
      items = u.items || (
        select coalesce(jsonb_object_agg(e.key, jsonb_build_array(
                 greatest((e.value ->> 0)::integer, coalesce((u.items -> e.key ->> 0)::integer, 0)),
                 greatest((e.value ->> 1)::integer, coalesce((u.items -> e.key ->> 1)::integer, 0)),
                 e.value ->> 2)), '{}'::jsonb)
        from jsonb_each(excluded.items) e),
      bank = case when excluded.bank = '{}'::jsonb then u.bank else excluded.bank end,
      updated_on = excluded.updated_on;

    -- 一個單元最多 250 KB（題庫全做完，最大的單元約 110 KB），一個小朋友最多 20 個單元。
    if exists (select 1 from public.usage_items u where u.device_id = p_device and u.profile_id = p_profile and u.unit = one.unit and octet_length(u.items::text) > 250000)
       or (select count(*) from public.usage_items u where u.device_id = p_device and u.profile_id = p_profile) > 20 then
      raise exception 'too many questions';
    end if;
  end loop;
end;
$$;

revoke all on function public.usage_items_report(uuid, uuid, jsonb, jsonb) from public, authenticated;
grant execute on function public.usage_items_report(uuid, uuid, jsonb, jsonb) to anon;

-- ---------- 給 TY 看的數字（只有後台看得到，anon 看不到） ----------

-- 每個小朋友每一題：同一個小朋友的兩台手機加起來（小朋友怎麼認，跟 usage_rows 一樣）。
create or replace view analytics.question_totals as
  with kids as (
    select distinct device_id, profile_id, family_key, child_key from analytics.usage_rows
  ), rows as (
    select k.family_key, k.child_key, u.unit, e.key as question,
           split_part(e.key, '/', 1) as card,
           (e.value ->> 0)::integer as answered, (e.value ->> 1)::integer as was_right,
           e.value ->> 2 as part, u.updated_on
      from public.usage_items u
      join kids k using (device_id, profile_id)
     cross join lateral jsonb_each(u.items) e
  )
  select family_key, child_key, unit, card, question,
         sum(answered)::integer as answered,
         sum(was_right)::integer as was_right,
         -- 兩台手機的 app 版本不同時，聽最近更新的那台。
         (array_agg(part order by updated_on desc, part desc))[1] as part
    from rows
   group by family_key, child_key, unit, card, question;

-- 題庫現在有幾題：最近更新的手機說的（同一天有新舊兩版時，題目多的那版）。
create or replace view analytics.question_bank as
  select b.unit, split_part(e.key, '.', 1)::integer as level, split_part(e.key, '.', 2) as topic, e.value::integer as cards
    from (
      select distinct on (u.unit) u.unit, u.bank
        from public.usage_items u
       where u.bank <> '{}'::jsonb
       order by u.unit, u.updated_on desc, (select sum(v.value::integer) from jsonb_each_text(u.bank) v) desc
    ) b
   cross join lateral jsonb_each_text(b.bank) e;

-- 覆蓋率。level 和 topic 都空著的那一行是整個單元；topic 空著的是那個難度。
-- children：玩過那個單元的小朋友。avg_pct / max_pct：這些小朋友平均、最多做過百分之幾。
-- met_by_anyone：至少一個小朋友做過的題目數。
create or replace view analytics.coverage_by_child as
  with met as (
    select q.child_key, q.unit, split_part(q.part, '.', 1)::integer as level, split_part(q.part, '.', 2) as topic,
           count(distinct q.card) as met
      from analytics.question_totals q
     where q.part <> '-'
     group by 1, 2, 3, 4
  ), kids as (select distinct child_key, unit from met)
  select k.child_key, k.unit, b.level, b.topic,
         coalesce(sum(m.met), 0)::integer as met,
         sum(b.cards)::integer as cards,
         round(100.0 * coalesce(sum(m.met), 0) / nullif(sum(b.cards), 0), 1) as pct
    from kids k
    join analytics.question_bank b on b.unit = k.unit
    left join met m on m.child_key = k.child_key and m.unit = b.unit and m.level = b.level and m.topic = b.topic
   group by grouping sets ((k.child_key, k.unit), (k.child_key, k.unit, b.level), (k.child_key, k.unit, b.level, b.topic));

create or replace view analytics.coverage as
  with anyone as (
    select unit, level, topic, count(*) as met
      from (select distinct unit, card, split_part(part, '.', 1)::integer as level, split_part(part, '.', 2) as topic
              from analytics.question_totals where part <> '-') q
     group by grouping sets ((unit), (unit, level), (unit, level, topic))
  )
  select c.unit, c.level, c.topic, max(c.cards) as cards,
         count(*) as children,
         round(avg(c.pct), 1) as avg_pct,
         max(c.pct) as max_pct,
         max(coalesce(a.met, 0)) as met_by_anyone
    from analytics.coverage_by_child c
    left join anyone a on a.unit = c.unit and a.level is not distinct from c.level and a.topic is not distinct from c.topic
   group by c.unit, c.level, c.topic
   order by c.unit, c.level nulls first, c.topic nulls first;

-- 常答錯的題目：第一次就答對的比例，低的在前面。
-- spoken：用說的，對不對是手機聽的，比用點的不準；台語用說的只看有沒有出聲。
create or replace view analytics.missed_questions as
  select unit, question, max(part) as part,
         count(*) as children,
         sum(answered)::integer as answered,
         sum(was_right)::integer as was_right,
         sum(answered - was_right)::integer as missed,
         round(100.0 * sum(was_right) / sum(answered), 1) as right_pct,
         (unit in ('say', 'tell') or question ~ '/(say|tell|quiz)' or question like 'jump:%') as spoken
    from analytics.question_totals
   where answered > 0 and part <> '-'
   group by unit, question
   order by right_pct, missed desc, unit, question;

revoke all on analytics.question_totals, analytics.question_bank, analytics.coverage_by_child, analytics.coverage, analytics.missed_questions from public, anon, authenticated;
