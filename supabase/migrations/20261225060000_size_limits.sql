-- 資料庫的上限：讓家庭同步和匿名使用摘要不會把免費空間用完。
-- 不刪、不改任何舊資料。app 不用改：平常的用量離這些上限很遠
-- （2026-12-25：最大的一份 15 萬字，一個家庭全部約 40 萬字）。
--
-- 2026-12-25 TY 同意（「都做，留 7 天」）後套用到線上資料庫。
--
-- 1. 舊的每題紀錄表 practice_events：app 從 2026-12-21 起不再寫入，關掉網頁寫入。77 筆舊資料留著。
-- 2. family_push：一份最多 100 萬字、一個家庭最多 100 份、全部最多 600 萬字；
--    所有家庭加起來超過 2 億字，就先不收新的或變大的資料；整個資料庫超過 450 MB 就先都不收
--    （免費方案 500 MB 滿了，整個資料庫會變成只能讀）。放不下時不丟錯誤，回 ok:false 加 full:true：
--    手機留著自己的資料，其他份照常同步，下次再試。舊版 app 也看得懂 ok:false。
-- 3. usage_report：同一天最多 2000 筆，已經有的那一筆照樣更新。

-- ---------- 1. practice_events ----------
drop policy if exists practice_events_anon_insert on public.practice_events;
revoke all on table public.practice_events from anon, authenticated;
revoke all (device_id, profile_id, app_version, item_id, category, target_sound, attempt, result, correct, round_type, practice_date)
  on table public.practice_events from anon, authenticated;
revoke all on sequence public.practice_events_id_seq from anon, authenticated;

-- ---------- 2. family_push ----------
create or replace function public.family_push(p_family text, p_doc_key text, p_version integer, p_blob text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  cur_version integer;
  cur_blob text;
  old_size bigint;
  new_size bigint;
  doc_count integer;
  family_size bigint;
  is_full boolean := false;
begin
  if p_family is null or p_family !~ '^[0-9a-f]{64}$'
     or p_doc_key is null or p_doc_key !~ '^[A-Za-z0-9:._-]{1,80}$'
     or p_blob is null or octet_length(p_blob) > 2000000 then
    raise exception 'bad input';
  end if;

  new_size := octet_length(p_blob);
  select octet_length(d.blob) into old_size
  from public.family_docs d
  where d.family_id = p_family and d.doc_key = p_doc_key;

  -- 新的一份，或比原來大：看看還放不放得下。
  if new_size > coalesce(old_size, 0) then
    select count(*), coalesce(sum(octet_length(d.blob)), 0) into doc_count, family_size
    from public.family_docs d
    where d.family_id = p_family;
    is_full := new_size > 1000000
      or (old_size is null and doc_count >= 100)
      or family_size - coalesce(old_size, 0) + new_size > 6000000
      or (select coalesce(sum(octet_length(d.blob)), 0) from public.family_docs d) + new_size > 200000000;
  end if;
  is_full := is_full or pg_catalog.pg_database_size(pg_catalog.current_database()) > 450000000;

  if is_full then
    null; -- 不寫入，下面回傳伺服器現在的版本和內容
  elsif coalesce(p_version, 0) = 0 then
    insert into public.family_docs (family_id, doc_key, version, blob)
    values (p_family, p_doc_key, 1, p_blob)
    on conflict (family_id, doc_key) do nothing;
    if found then
      return jsonb_build_object('ok', true, 'version', 1);
    end if;
  else
    update public.family_docs
       set version = version + 1, blob = p_blob, updated_at = now()
     where family_id = p_family and doc_key = p_doc_key and version = p_version;
    if found then
      return jsonb_build_object('ok', true, 'version', p_version + 1);
    end if;
  end if;

  select d.version, d.blob into cur_version, cur_blob
  from public.family_docs d
  where d.family_id = p_family and d.doc_key = p_doc_key;
  return jsonb_build_object('ok', false, 'version', coalesce(cur_version, 0), 'blob', cur_blob)
    || case when is_full then jsonb_build_object('full', true) else '{}'::jsonb end;
end;
$$;

revoke all on function public.family_push(text, text, integer, text) from public;
grant execute on function public.family_push(text, text, integer, text) to anon, authenticated;

-- ---------- 3. usage_report ----------
create index if not exists daily_usage_date_idx on public.daily_usage (usage_date);

create or replace function public.daily_usage_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.daily_usage u where u.usage_date = new.usage_date) >= 2000
     and not exists (
       select 1 from public.daily_usage u
       where u.device_id = new.device_id and u.profile_id = new.profile_id and u.usage_date = new.usage_date
     ) then
    raise exception 'too many rows for this day';
  end if;
  return new;
end;
$$;
revoke all on function public.daily_usage_limit() from public, anon, authenticated;

drop trigger if exists daily_usage_limit on public.daily_usage;
create trigger daily_usage_limit before insert on public.daily_usage
  for each row execute function public.daily_usage_limit();
