-- AESOP & ME v1.0 | Supabase SQL Editor에서 실행합니다.
-- 주의: 기존 동일 이름 테이블이 있으면 먼저 백업 및 구조 확인. 새 프로젝트 기준.
-- 공개 웹에서 secret/service_role 키를 쓰지 마세요. 참가자는 익명 Supabase Auth,
-- 관리자는 이메일 로그인 + aesop_admins에 등록된 UUID로 구분합니다.
begin;
create table if not exists public.aesop_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table if not exists public.aesop_sessions (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 1 and 80),
  date date not null, active boolean not null default true,
  created_at timestamptz not null default now()
);
-- 닉네임과 결과만 저장. 생년월일, 출생시간, 원본 간지, 문항별 응답은 컬럼 자체를 두지 않음.
create table if not exists public.aesop_results (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.aesop_sessions(id) on delete restrict,
  user_id uuid not null references auth.users(id) on delete cascade,
  nickname text not null check (length(btrim(nickname)) between 1 and 40),
  type text not null check (type ~ '^[EI][SN][TF][JP]$'),
  scores jsonb not null check (
    jsonb_typeof(scores)='object' and scores ?& array['EI','SN','TF','JP'] and
    scores - array['EI','SN','TF','JP'] = '{}'::jsonb and
    jsonb_typeof(scores->'EI')='number' and jsonb_typeof(scores->'SN')='number' and
    jsonb_typeof(scores->'TF')='number' and jsonb_typeof(scores->'JP')='number' and
    (scores->>'EI')::numeric between 0 and 100 and (scores->>'SN')::numeric between 0 and 100 and
    (scores->>'TF')::numeric between 0 and 100 and (scores->>'JP')::numeric between 0 and 100
  ),
  element text check (element in ('wood','fire','earth','metal','water')),
  element_mode text not null check (element_mode in ('none','simple','detail','choose')),
  created_at timestamptz not null default now(),
  check (element_mode <> 'none' or element is null)
);
create index if not exists aesop_results_session_idx on public.aesop_results(session_id);
create index if not exists aesop_results_user_idx on public.aesop_results(user_id);

-- RLS 필수: 관리자 여부는 서버 테이블에만 저장되고, 클라이언트가 등록할 수 없습니다.
alter table public.aesop_admins enable row level security;
alter table public.aesop_sessions enable row level security;
alter table public.aesop_results enable row level security;
revoke all on public.aesop_admins, public.aesop_sessions, public.aesop_results from public, anon, authenticated;
grant select on public.aesop_admins to authenticated;
grant select, insert, update on public.aesop_sessions to authenticated;
grant select, insert, delete on public.aesop_results to authenticated;

-- 기존 스크립트의 정책만 제거하여 재실행 가능하게 합니다.
drop policy if exists aesop_admin_self on public.aesop_admins;
create policy aesop_admin_self on public.aesop_admins for select to authenticated using (user_id=(select auth.uid()));

drop policy if exists aesop_read_sessions on public.aesop_sessions;
create policy aesop_read_sessions on public.aesop_sessions for select to authenticated using (
  active or exists (select 1 from public.aesop_admins a where a.user_id=(select auth.uid()))
);
drop policy if exists aesop_admin_create_session on public.aesop_sessions;
create policy aesop_admin_create_session on public.aesop_sessions for insert to authenticated with check (
  exists (select 1 from public.aesop_admins a where a.user_id=(select auth.uid()))
);
drop policy if exists aesop_admin_update_session on public.aesop_sessions;
create policy aesop_admin_update_session on public.aesop_sessions for update to authenticated using (
  exists (select 1 from public.aesop_admins a where a.user_id=(select auth.uid()))
) with check (exists (select 1 from public.aesop_admins a where a.user_id=(select auth.uid())));

drop policy if exists aesop_read_own_or_admin on public.aesop_results;
create policy aesop_read_own_or_admin on public.aesop_results for select to authenticated using (
  user_id=(select auth.uid()) or exists (select 1 from public.aesop_admins a where a.user_id=(select auth.uid()))
);
drop policy if exists aesop_insert_own_active on public.aesop_results;
create policy aesop_insert_own_active on public.aesop_results for insert to authenticated with check (
  user_id=(select auth.uid()) and exists (select 1 from public.aesop_sessions s where s.id=session_id and s.active)
);
drop policy if exists aesop_admin_delete_results on public.aesop_results;
create policy aesop_admin_delete_results on public.aesop_results for delete to authenticated using (
  exists (select 1 from public.aesop_admins a where a.user_id=(select auth.uid()))
);
commit;

-- 관리자 등록 방법 (예시를 실제 Authentication > Users UUID로 바꿔 SQL Editor에서 별도 실행):
-- insert into public.aesop_admins(user_id) values ('실제-관리자-UUID') on conflict do nothing;
-- 참가자 익명 로그인 허용 후 CAPTCHA 및 rate limit은 프로젝트 설정에서 적용합니다.
