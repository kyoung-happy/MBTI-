-- 선택사항: SQL Editor에서 체험 회차를 생성합니다. 실제 운영에서는 관리자 화면에서 등록하세요.
insert into public.aesop_sessions(id,name,date,active)
values ('b7fdcd04-69fe-4094-8826-c4a46c219ad1', '1회차 · 교육 체험', current_date, true)
on conflict (id) do nothing;
