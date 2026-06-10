-- SNUV 데이터베이스 스키마
-- Supabase SQL Editor에 붙여넣어 실행하세요

create extension if not exists "pgcrypto";

-- 유저
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  department text not null,
  created_at timestamptz not null default now()
);

-- 트랙 A 예약 (출시 예정, 테이블만 생성)
create table if not exists reservations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  destination text not null,
  slot_time time not null,
  reservation_type text not null check (reservation_type in ('single', 'recurring')),
  recurring_days text[] default '{}',
  min_passengers int not null check (min_passengers in (2, 3)),
  matching_priority int not null default 1,
  reserved_date date,
  created_at timestamptz not null default now()
);

-- 트랙 B 매칭 요청
create table if not exists matching_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  destination text not null,
  min_passengers int not null check (min_passengers in (2, 3, 4)),
  status text not null default 'waiting' check (status in ('waiting', 'matched', 'cancelled')),
  room_id uuid,
  applied_at timestamptz not null default now()
);

-- 채팅방
create table if not exists rooms (
  id uuid primary key default gen_random_uuid(),
  destination text not null,
  status text not null default 'active' check (status in ('active', 'closed')),
  representative_user_id uuid not null references users(id),
  taxi_number text,
  account_number text,
  created_at timestamptz not null default now()
);

-- 채팅방 멤버
create table if not exists room_members (
  room_id uuid not null references rooms(id),
  user_id uuid not null references users(id),
  primary key (room_id, user_id)
);

-- 메시지
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references rooms(id),
  user_id uuid references users(id), -- null이면 시스템 메시지
  content text not null,
  message_type text not null default 'user'
    check (message_type in ('user', 'system', 'kakao_link', 'taxi_info', 'account_info')),
  created_at timestamptz not null default now()
);

-- matching_requests에 room_id FK 추가
alter table matching_requests
  add constraint matching_requests_room_id_fkey
  foreign key (room_id) references rooms(id);

-- Realtime 활성화
alter publication supabase_realtime add table matching_requests;
alter publication supabase_realtime add table messages;
alter publication supabase_realtime add table rooms;

-- RLS 비활성화 (데모용, 프로덕션에서는 활성화 필요)
alter table users disable row level security;
alter table reservations disable row level security;
alter table matching_requests disable row level security;
alter table rooms disable row level security;
alter table room_members disable row level security;
alter table messages disable row level security;
