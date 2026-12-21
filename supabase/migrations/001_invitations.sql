-- ============================================================================
-- 멀티 커플 청첩장 — 데이터 기반 마련 (Phase 1)
-- 실행 방법: Supabase 대시보드 → SQL Editor → 아래 전체 붙여넣고 Run
-- (대시보드는 postgres 권한으로 실행되므로 RLS 를 우회해 시드까지 한 번에 들어간다)
-- 한 번만 실행하면 된다. 재실행해도 안전하도록 IF NOT EXISTS / ON CONFLICT 사용.
-- ============================================================================

-- 1) invitations 테이블 (커플당 1행) --------------------------------------------
create table if not exists public.invitations (
  id            uuid primary key default gen_random_uuid(),
  slug          text unique not null,
  content       jsonb not null default '{}'::jsonb,
  groom_birth   text,                       -- 커플 관리자 인증용 8자리
  bride_birth   text,
  is_published  boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- updated_at 자동 갱신 트리거
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists trg_invitations_updated_at on public.invitations;
create trigger trg_invitations_updated_at
  before update on public.invitations
  for each row execute function public.set_updated_at();

-- 2) 방명록(star_messages)에 커플 구분 컬럼 추가 --------------------------------
alter table public.star_messages
  add column if not exists invitation_id uuid references public.invitations(id) on delete cascade;

create index if not exists idx_star_messages_invitation on public.star_messages(invitation_id);

-- 3) RLS: 발행된 청첩장만 공개 읽기 (쓰기는 서버 service-role 로만) --------------
alter table public.invitations enable row level security;

drop policy if exists "public read published invitations" on public.invitations;
create policy "public read published invitations"
  on public.invitations for select
  using (is_published = true);
-- insert/update/delete 정책 없음 → anon 쓰기 차단. 서버(service-role)는 RLS 우회.

-- 4) 스토리지 버킷 (갤러리/썸네일 사진) -----------------------------------------
insert into storage.buckets (id, name, public)
values ('invitation-photos', 'invitation-photos', true)
on conflict (id) do nothing;

drop policy if exists "public read invitation photos" on storage.objects;
create policy "public read invitation photos"
  on storage.objects for select
  using (bucket_id = 'invitation-photos');
-- 업로드/삭제는 서버(service-role)로만 → anon 쓰기 정책 없음.

-- 5) 현재 별 컨셉 청첩장을 시드 커플로 입력 -------------------------------------
--    생년월일은 기존 admin_credentials 값을 재사용한다.
insert into public.invitations (slug, groom_birth, bride_birth, is_published, content)
values (
  'yujeong-jaekeun',
  (select groom_birth from public.admin_credentials limit 1),
  (select bride_birth from public.admin_credentials limit 1),
  true,
  '{"couple":{"groomEn":"JAEKEUN","brideEn":"YUJEONG","groomKo":"김재근","brideKo":"김유정"},"date":{"iso":"2027-10-23","display":"2027. 10. 23. SAT","time":"오후 12시"},"greeting":{"paragraphs":["평범한 하루가 특별해지는 건\n함께하는 사람 덕분이라는 걸\n서로를 통해 알게 되었습니다.","같은 계절을 몇 번 지나는 동안\n서로 없는 하루를 상상하기 어려워졌고"],"emphasis":"이제 두 사람이\n하나의 이름으로\n새로운 계절을 맞이하려 합니다.","closing":"귀한 걸음으로 축복해 주시면 감사하겠습니다."},"gallery":{"images":["/images/gallery/01.jpg","/images/gallery/02.jpg","/images/gallery/03.jpg","/images/gallery/04.jpg","/images/gallery/05.jpg","/images/gallery/06.jpg","/images/gallery/07.jpg","/images/gallery/08.jpg","/images/gallery/09.jpg"],"objectPositions":["center center","center center","center center","center center","center top","center center","left center","center center","left center"]},"location":{"venueName":"울산시티컨벤션","hall":"그린나래홀 1F","address":"울산 중구 염포로 55 울산종합운동장 1-2층","lat":35.561316,"lng":129.348165,"mapQuery":"울산시티컨벤션","transit":{"lines":["114 · 118 · 762 · 741 · 711","735 · 128 · 721 · 722 · 724","731 · 순환11 · 순환12 · 순환21 · 순환22"],"note":"종합운동장앞 하차 · 도보 약 2분"},"parking":"울산종합운동장 내 주차장 이용"},"money":[{"label":"신랑측","accounts":[{"name":"김재근","bank":"카카오뱅크","number":"3333-00-0000000"},{"name":"김한민","bank":"국민은행","number":"000000-00-000000"},{"name":"한수경","bank":"신한은행","number":"000-000-000000"}]},{"label":"신부측","accounts":[{"name":"김유정","bank":"카카오뱅크","number":"3333-00-0000000"},{"name":"김경연","bank":"경남은행","number":"000000-00-000000"},{"name":"배은주","bank":"농협은행","number":"000-000-000000"}]}],"info":[{"title":"🌸 화동 소개","name":"김도윤","relation":"신부 친척 동생","message":"오늘 꽃길을 함께 걸어줄 작은 친구,\n김도윤이 두 사람의 첫 걸음을 빛내줄 거예요 ✨"}],"share":{"description":"2027. 10. 23. SAT 오후 12시 | 울산시티컨벤션","thumbnailUrl":"https://wedding-invitation-eight-dusky-18.vercel.app/images/landing/landing.jpg"},"rsvp":{"enabled":true}}'::jsonb
)
on conflict (slug) do nothing;

-- 6) 기존 방명록을 시드 커플에 연결 ---------------------------------------------
update public.star_messages
  set invitation_id = (select id from public.invitations where slug = 'yujeong-jaekeun' limit 1)
  where invitation_id is null;
