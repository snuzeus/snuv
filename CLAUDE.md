# SNUV — 기술 설계서

서울대 학생 대상 카카오T 택시 동승 매칭 서비스. 최대 60명 동시 접속 데모. 모바일 웹 우선.

---

## 1. 기술 스택

| 영역 | 기술 |
|------|------|
| 프레임워크 | Next.js 14 (App Router) |
| 전역 상태 | Zustand |
| 서버 상태 | TanStack Query v5 |
| 실시간 | Supabase Realtime |
| DB | Supabase (PostgreSQL) |
| 스타일 | Tailwind CSS |

---

## 2. 폴더 구조

```
app/
  login/page.tsx              이름·학과 입력 로그인
  home/page.tsx               트랙 A / B 선택
  track-a/page.tsx            고정 노선 예약
  track-b/page.tsx            실시간 매칭 신청
  track-b/waiting/page.tsx    매칭 대기 (Realtime 구독)
  chat/[roomId]/page.tsx      그룹 채팅방

components/
  ui/                         Button, Card, Badge, Toast
  track-a/                    SlotGrid, ReservationForm
  track-b/                    MatchingForm, WaitingStatus
  chat/                       ChatBubble, KakaoTLink, RepresentativeActions

hooks/
  useUser.ts                  로컬스토리지 세션
  useMatching.ts              매칭 신청·구독
  useChat.ts                  채팅 실시간 구독·전송

stores/
  userStore.ts                userId, name, department
  matchingStore.ts            destination, minPassengers, roomId
  chatStore.ts                messages, isRepresentative

lib/
  supabase.ts
  matching-logic.ts           그룹 확정 조건 판별 (순수 함수)
  kakao-deeplink.ts           카카오T URL 생성
  constants.ts                고정 노선·좌표·시간 슬롯
```

---

## 3. 고정 데이터 (constants.ts)

```
출발지: 공대 BBQ 앞 (좌표 직접 확인 필요)

목적지:
  sillim2   | 서울대입구역 2번출구
  nakseong4 | 낙성대역 4번출구
  sinseong  | 신성초등학교

트랙 A 시간 슬롯:
  오전: 08:00 / 08:30 / 09:00 / 09:30
  오후: 17:30 / 18:00 / 18:30 / 19:00
```

---

## 4. User Flow

### 로그인
- 이름(2자 이상) + 학과 입력 → Supabase `users` INSERT → localStorage 저장 → /home
- 재접속 시 localStorage userId 있으면 /home 바로 이동

### 트랙 A — 고정 노선 예약 (출시 예정 · 현재 비활성화)
- /home의 트랙 A 버튼은 비활성화 처리 (클릭 불가, 회색 + "출시 예정" 뱃지)
- /track-a 라우트는 코드로 존재하나 진입 불가
1. 목적지 선택 → 시간 슬롯 선택
2. 예약 유형: 단건(날짜 지정) / 정기(요일 반복, 우선순위 가중치 +1)
3. 최소 승차 인원 선택 (2인 / 3인)
4. `reservations` INSERT → 완료 토스트 → /home

### 트랙 B — 실시간 매칭
1. 목적지 + 최소 승차 인원(2/3/4인) 선택 → 신청
2. `matching_requests` INSERT → /track-b/waiting 이동
3. 대기 화면에서 같은 목적지 대기자 실시간 표시
4. 그룹 확정 시 `rooms` 생성 → /chat/[roomId] 자동 이동

### 채팅 & 택시 호출
1. 채팅방 진입 시 시스템 메시지: "대표자: [이름]님"
2. 카카오T 딥링크 카드 자동 표시 (출발지·목적지 좌표 파라미터 포함)
3. 대표자 전용 패널:
   - 택시 번호 입력 → 채팅방에 공유
   - 계좌번호 입력 → 채팅방에 공유
   - 입금 확인 후 "채팅방 종료" → 전원 /home 리다이렉트
4. 비대표자는 채팅방 나가기 불가

---

## 5. 매칭 로직 (matching-logic.ts)

```
canFormGroup(requests) → boolean

조건: 총 인원 >= max(각 요청자의 minPassengers)

예시:
  [2, 3, 3] → 총 3명, max 3 → 확정
  [2, 3]   → 총 2명, max 3 → 대기
  [2,2,4,4]→ 총 4명, max 4 → 확정

대표자: appliedAt 가장 빠른 사람
그룹 확정은 Supabase Edge Function(트랜잭션)에서 처리 → 중복 방지
```

---

## 6. DB 테이블

```
users             id, name, department, created_at
reservations      id, user_id, destination, slot_time, reservation_type,
                  recurring_days[], min_passengers, matching_priority, reserved_date
matching_requests id, user_id, destination, min_passengers,
                  status(waiting|matched|cancelled), room_id, applied_at
rooms             id, destination, status(active|closed),
                  representative_user_id, taxi_number, account_number
room_members      room_id, user_id
messages          id, room_id, user_id(NULL=시스템), content, message_type, created_at
```

---

## 7. Design System

**Layout**
- 전체: `max-w-[430px] mx-auto`
- 헤더: `h-14 sticky top-0 z-50`
- 콘텐츠: `h-[calc(100dvh-3.5rem)] overflow-y-auto`

**컬러**

| 용도 | 클래스 |
|------|--------|
| 브랜드 | `bg-blue-600 text-white` |
| 배경 | `bg-gray-50` |
| 카드 | `bg-white border border-gray-100` |
| 카카오T | `bg-yellow-400 text-gray-900` |
| 매칭중 뱃지 | `bg-blue-100 text-blue-700` |
| 확정 뱃지 | `bg-green-100 text-green-700` |

**카드**: `rounded-2xl p-4 shadow-sm border border-gray-100`

**인터랙션**
- 로딩: `disabled` + `animate-spin` 아이콘
- 매칭 대기: 점 3개 `animate-bounce` 순차 딜레이
- 선택 상태: `ring-2 ring-blue-600 transition-all duration-150`
- 포커스: `outline-none focus-visible:ring-2 focus-visible:ring-blue-500`
