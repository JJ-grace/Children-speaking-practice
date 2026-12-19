-- 家庭碼同步：讓輸入同一組家庭碼的裝置共用小朋友的資料。
-- 只新增，不動 practice_events / items_catalog。
--
-- 安全設計：
-- * family_id 是「家庭碼」的 SHA-256（手機算好才送出），伺服器看不到家庭碼本身。
-- * blob 是手機用家庭碼加密過的資料（AES-GCM），伺服器看不到名字或金幣。
-- * 表格開 RLS、沒有任何 policy，anon 不能直接 select / insert / update。
--   只能透過下面兩個函式，而且一定要給完整的 family_id，所以沒辦法列出別人的家庭。

create table if not exists public.family_docs (
  family_id  text        not null check (family_id ~ '^[0-9a-f]{64}$'),
  doc_key    text        not null check (doc_key ~ '^[A-Za-z0-9:._-]{1,80}$'),
  version    integer     not null default 1 check (version >= 1),
  blob       text        not null check (char_length(blob) <= 2000000),
  updated_at timestamptz not null default now(),
  primary key (family_id, doc_key)
);

comment on table public.family_docs is
  'Family-code sync. family_id = sha256 of the family code; blob = client-side AES-GCM ciphertext. No direct access for anon: use family_pull / family_push.';

alter table public.family_docs enable row level security;
revoke all on table public.family_docs from anon, authenticated;

-- 讀：回傳這個家庭裡、版本和手機已知版本不同的文件。
create or replace function public.family_pull(p_family text, p_known jsonb default '{}'::jsonb)
returns table (doc_key text, version integer, blob text)
language sql
stable
security definer
set search_path = ''
as $$
  select d.doc_key, d.version, d.blob
  from public.family_docs d
  where p_family ~ '^[0-9a-f]{64}$'
    and d.family_id = p_family
    and d.version is distinct from nullif(coalesce(p_known, '{}'::jsonb) ->> d.doc_key, '')::integer;
$$;

-- 寫：版本相同才寫入（compare-and-swap）。版本不同時回傳伺服器上的版本和內容，手機合併後再寫一次。
create or replace function public.family_push(p_family text, p_doc_key text, p_version integer, p_blob text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  cur_version integer;
  cur_blob text;
  doc_count integer;
begin
  if p_family is null or p_family !~ '^[0-9a-f]{64}$'
     or p_doc_key is null or p_doc_key !~ '^[A-Za-z0-9:._-]{1,80}$'
     or p_blob is null or char_length(p_blob) > 2000000 then
    raise exception 'bad input';
  end if;

  if coalesce(p_version, 0) = 0 then
    select count(*) into doc_count from public.family_docs where family_id = p_family;
    if doc_count >= 200 then
      raise exception 'too many docs';
    end if;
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
  return jsonb_build_object('ok', false, 'version', coalesce(cur_version, 0), 'blob', cur_blob);
end;
$$;

revoke all on function public.family_pull(text, jsonb) from public;
revoke all on function public.family_push(text, text, integer, text) from public;
grant execute on function public.family_pull(text, jsonb) to anon, authenticated;
grant execute on function public.family_push(text, text, integer, text) to anon, authenticated;
