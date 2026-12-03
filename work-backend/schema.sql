-- ════════════════════════════════════════════════════════════════
-- 은성 워크 (사내 소통 앱) 저장소
--  · 자료는 app.docs 한 표에 '문서' 단위로 담는다 (직원, 컬러, 샘플북, 일정, 용어, 현장, 현장 기록, 공지, 공지 확인)
--  · 표는 밖에서 직접 못 읽는다. 접속코드를 아는 사람만 아래 work_* 함수로 읽고 쓴다.
--  · 여러 번 실행해도 안전하다.
-- ════════════════════════════════════════════════════════════════
create schema if not exists app;

create table if not exists app.config(
  key   text primary key,
  value text not null
);
create table if not exists app.docs(
  kind       text        not null,
  id         text        not null,
  data       jsonb       not null default '{}'::jsonb,
  deleted    boolean     not null default false,
  updated_at timestamptz not null default clock_timestamp(),
  updated_by text        not null default '',
  primary key(kind, id)
);
create index if not exists docs_updated_at on app.docs(updated_at);
create table if not exists app.push_subs(
  endpoint   text primary key,
  staff_id   text not null,
  p256dh     text not null,
  auth       text not null,
  ua         text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists push_subs_staff on app.push_subs(staff_id);

alter table app.config    enable row level security;
alter table app.docs      enable row level security;
alter table app.push_subs enable row level security;
revoke all on schema app from public, anon, authenticated;
revoke all on all tables in schema app from public, anon, authenticated;

-- 접속코드 확인. 코드 자체는 저장하지 않고 sha256 값만 둔다.
create or replace function app.guard(p_code text) returns void
language plpgsql security definer set search_path = '' as $$
declare h text;
begin
  select value into h from app.config where key = 'code_hash';
  if h is null or p_code is null or length(p_code) > 200
     or encode(sha256(convert_to(p_code, 'UTF8')), 'hex') <> h then
    perform pg_sleep(0.7);                       -- 마구 찍어 맞히기 늦추기
    raise exception 'bad_code';
  end if;
end $$;
revoke all on function app.guard(text) from public, anon, authenticated;

create or replace function public.work_check(p_code text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  perform app.guard(p_code);
  return true;
end $$;

-- 받기: p_since가 없으면 전부(지운 것 제외), 있으면 그 뒤로 바뀐 것(지운 것 포함)
create or replace function public.work_pull(p_code text, p_since timestamptz default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare t timestamptz := clock_timestamp() - interval '3 seconds';
        r jsonb;
begin
  perform app.guard(p_code);
  select coalesce(jsonb_agg(jsonb_build_object('k', kind, 'i', id, 'd', data, 'x', deleted) order by updated_at), '[]'::jsonb)
    into r
    from app.docs
   where (p_since is null and not deleted) or (p_since is not null and updated_at > p_since);
  return jsonb_build_object('now', t, 'docs', r);
end $$;

-- 올리기: put(통째로), new(없을 때만), patch(고친 칸만 덮기, null은 칸 지우기), del(지우기)
create or replace function public.work_save(p_code text, p_ops jsonb, p_who text default '') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare o jsonb; k text; i text; d jsonb; n int := 0; who text := left(coalesce(p_who, ''), 80);
begin
  perform app.guard(p_code);
  if p_ops is null or jsonb_typeof(p_ops) <> 'array' or jsonb_array_length(p_ops) > 500 then
    raise exception 'bad_ops';
  end if;
  for o in select value from jsonb_array_elements(p_ops) loop
    k := o->>'k'; i := o->>'i'; d := coalesce(o->'d', '{}'::jsonb);
    if k is null or i is null or length(i) = 0 or length(i) > 160
       or k not in ('staff','color','book','event','term','project','log','notice','ack','meta')
       or jsonb_typeof(d) <> 'object' then
      raise exception 'bad_ops';
    end if;
    if length(d::text) > 400000 then raise exception 'too_big'; end if;
    case o->>'o'
      when 'put' then
        insert into app.docs(kind, id, data, deleted, updated_at, updated_by)
        values (k, i, d, false, clock_timestamp(), who)
        on conflict (kind, id) do update
          set data = excluded.data, deleted = false, updated_at = excluded.updated_at, updated_by = excluded.updated_by;
      when 'new' then
        insert into app.docs(kind, id, data, deleted, updated_at, updated_by)
        values (k, i, d, false, clock_timestamp(), who)
        on conflict (kind, id) do nothing;
      when 'patch' then
        update app.docs
           set data = jsonb_strip_nulls(data || d), updated_at = clock_timestamp(), updated_by = who
         where kind = k and id = i and not deleted;
      when 'del' then
        update app.docs
           set deleted = true, data = '{}'::jsonb, updated_at = clock_timestamp(), updated_by = who
         where kind = k and id = i and not deleted;
      else raise exception 'bad_ops';
    end case;
    n := n + 1;
  end loop;
  return jsonb_build_object('ok', true, 'n', n);
end $$;

-- 알림 받을 기기 등록·해지
create or replace function public.work_sub(p_code text, p_staff text, p_endpoint text, p_p256dh text, p_auth text, p_ua text default '') returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  perform app.guard(p_code);
  if p_staff is null or p_endpoint is null or p_p256dh is null or p_auth is null
     or length(p_endpoint) > 1000 or length(p_p256dh) > 200 or length(p_auth) > 100
     or p_endpoint !~ '^https://[A-Za-z0-9.-]+\.(googleapis\.com|push\.apple\.com|mozilla\.com|windows\.com)/' then
    raise exception 'bad_sub';
  end if;
  insert into app.push_subs(endpoint, staff_id, p256dh, auth, ua)
  values (p_endpoint, left(p_staff, 80), p_p256dh, p_auth, left(coalesce(p_ua, ''), 200))
  on conflict (endpoint) do update
    set staff_id = excluded.staff_id, p256dh = excluded.p256dh, auth = excluded.auth, ua = excluded.ua;
  return true;
end $$;
create or replace function public.work_unsub(p_code text, p_endpoint text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  perform app.guard(p_code);
  delete from app.push_subs where endpoint = p_endpoint;
  return true;
end $$;

-- 아래 셋은 서버 쪽 함수(Edge Function)만 쓴다. 알림 서명 키가 들어 있어 밖에서는 못 부른다.
create or replace function public.work_conf(p_code text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform app.guard(p_code);
  return (select coalesce(jsonb_object_agg(key, value), '{}'::jsonb) from app.config where key in ('vapid_public', 'vapid_private', 'contact'));
end $$;
-- 알림 서명 키: 처음 한 번 서버 함수가 만들어서 넣는다. 이미 있으면 있는 공개 키를 돌려준다.
create or replace function public.work_vapid(p_code text, p_pub text, p_priv text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  perform app.guard(p_code);
  if p_pub is not null and p_priv is not null and not exists (select 1 from app.config where key = 'vapid_public') then
    insert into app.config(key, value) values ('vapid_public', p_pub), ('vapid_private', p_priv) on conflict (key) do nothing;
  end if;
  return (select value from app.config where key = 'vapid_public');
end $$;
create or replace function public.work_subs(p_code text, p_to jsonb, p_from text, p_self boolean default false)
returns table(endpoint text, p256dh text, auth text)
language plpgsql security definer set search_path = '' as $$
begin
  perform app.guard(p_code);
  return query
    select s.endpoint, s.p256dh, s.auth
      from app.push_subs s
     where (p_to is null or jsonb_typeof(p_to) <> 'array' or s.staff_id in (select jsonb_array_elements_text(p_to)))
       and (coalesce(p_self, false) or s.staff_id <> coalesce(p_from, ''));
end $$;
create or replace function public.work_prune(p_endpoints text[]) returns int
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  delete from app.push_subs where endpoint = any(p_endpoints);
  get diagnostics n = row_count;
  return n;
end $$;

revoke all on function public.work_check(text)                                from public, authenticated;
revoke all on function public.work_pull(text, timestamptz)                    from public, authenticated;
revoke all on function public.work_save(text, jsonb, text)                    from public, authenticated;
revoke all on function public.work_sub(text, text, text, text, text, text)    from public, authenticated;
revoke all on function public.work_unsub(text, text)                          from public, authenticated;
revoke all on function public.work_conf(text)                                 from public, anon, authenticated;
revoke all on function public.work_subs(text, jsonb, text, boolean)           from public, anon, authenticated;
revoke all on function public.work_prune(text[])                              from public, anon, authenticated;
revoke all on function public.work_vapid(text, text, text)                    from public, anon, authenticated;
grant execute on function public.work_check(text)                             to anon, service_role;
grant execute on function public.work_pull(text, timestamptz)                 to anon, service_role;
grant execute on function public.work_save(text, jsonb, text)                 to anon, service_role;
grant execute on function public.work_sub(text, text, text, text, text, text) to anon, service_role;
grant execute on function public.work_unsub(text, text)                       to anon, service_role;
grant execute on function public.work_conf(text)                              to service_role;
grant execute on function public.work_subs(text, jsonb, text, boolean)        to service_role;
grant execute on function public.work_prune(text[])                           to service_role;
grant execute on function public.work_vapid(text, text, text)                 to service_role;

-- 사진·도면 저장소. 올리기는 서버 함수가 내준 자리(서명된 주소)로만 된다.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('work', 'work', true, 26214400, array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do nothing;
