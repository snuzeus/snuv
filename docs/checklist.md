작성하신 claude.md를 기반으로 생성한 **[개발 마일스톤 및 체크리스트]**입니다.

---

## Phase 1: 인프라 및 전역 상태

- [x] `lib/constants.ts` — 출발지·목적지 좌표, 시간 슬롯 상수 정의 (High)
- [x] `lib/supabase.ts` — Supabase 클라이언트 초기화 (High)
- [x] `types/index.ts` — User, MatchingRequest, Room, Message 도메인 타입 정의 (High)
- [x] `stores/userStore.ts` — userId, name, department + setUser/clearUser 액션 (High)
- [x] `stores/matchingStore.ts` — destination, minPassengers, roomId, status + 액션 (High)
- [x] `stores/chatStore.ts` — messages, isRepresentative, roomId + 액션
- [x] `lib/matching-logic.ts` — canFormGroup(requests) 순수 함수 구현 (High)
- [x] `lib/kakao-deeplink.ts` — 출발지·목적지 좌표 기반 카카오T URL 생성 함수
- [x] Supabase 테이블 생성 — `supabase/schema.sql` 작성 완료, SQL Editor에서 실행 필요 (High)
- [x] Supabase Edge Function — `supabase/functions/confirm-group/index.ts` 작성 완료 (High)

---

## Phase 2: 기능 구현

### 공통 UI 컴포넌트
- [x] `components/ui/Button.tsx` — loading(animate-spin), disabled 상태 포함
- [x] `components/ui/Card.tsx` — rounded-2xl p-4 shadow-sm border border-gray-100 통일값
- [x] `components/ui/Badge.tsx` — 매칭중(blue-100), 확정(green-100), 출시예정(orange-50) 변형
- [x] `components/ui/Toast.tsx` — 완료/에러 토스트 메시지

### 훅
- [x] `hooks/useUser.ts` — localStorage snuv_user 읽기·쓰기, userStore hydrate (High)
- [x] `hooks/useMatching.ts` — matching_requests INSERT, Supabase Realtime 구독 (High)
- [x] `hooks/useChat.ts` — messages Realtime 구독, 메시지 전송

### 로그인 Flow
- [x] `app/login/page.tsx` — 이름(2자 이상)·학과 입력 폼, 유효성 검사
- [x] 로그인 시 Supabase users INSERT → localStorage 저장 → /home 이동 (High)
- [x] 재접속 시 localStorage userId 확인 → /home 자동 이동

### 홈
- [x] `app/home/page.tsx` — 트랙 A(비활성·출시예정 뱃지) / 트랙 B 선택 카드
- [x] 트랙 A 카드 — 클릭 불가, opacity-50, cursor-not-allowed 처리

### 트랙 B — 실시간 매칭
- [x] `components/track-b/MatchingForm.tsx` — 목적지 선택, 최소 승차 인원(2/3/4인) 선택
- [x] `app/track-b/page.tsx` — MatchingForm 렌더링, 신청 버튼 → matching_requests INSERT (High)
- [x] `components/track-b/WaitingStatus.tsx` — 대기자 목록 실시간 표시 (이름·학과·최소인원)
- [x] `app/track-b/waiting/page.tsx` — Supabase Realtime 구독, 그룹 확정 감지 → /chat/[roomId] 이동 (High)

### 채팅 & 택시 호출
- [x] `components/chat/ChatBubble.tsx` — user 말풍선 / system 메시지 / info 카드 구분 렌더링
- [x] `components/chat/KakaoTLink.tsx` — 카카오T 딥링크 카드 (bg-yellow-400, 좌표 파라미터 포함) (High)
- [x] `components/chat/RepresentativeActions.tsx` — 택시번호 입력·공유, 계좌번호 입력·공유, 채팅방 종료 패널
- [x] `app/chat/[roomId]/page.tsx` — 채팅방 진입, 시스템 메시지 초기화, 대표자 여부 판별 (High)
- [x] 채팅방 진입 시 "대표자: [이름]님" 시스템 메시지 자동 표시
- [x] 비대표자 — 채팅방 나가기 버튼 숨김 처리
- [x] 대표자 채팅방 종료 — rooms status → closed, 전원 /home 리다이렉트 (High)

---

## Phase 3: 품질 및 테스트

- [x] useEffect 클린업 — useMatching.ts Realtime 구독 해제 (Phase 2에서 구현 완료)
- [x] useEffect 클린업 — useChat.ts Realtime 채널 구독 해제 (Phase 2에서 구현 완료)
- [x] 브라우저 이탈 처리 — beforeunload 시 localStorage 정리 + sendBeacon 호출
- [x] 반응형 — max-w-[430px] mx-auto 모바일 레이아웃 전 페이지 적용 완료
- [x] 포커스 스타일 전역 적용 — focus-visible:ring-2 focus-visible:ring-blue-500 전 입력·버튼 적용
- [x] 선택 상태 인터랙션 — ring-2 ring-blue-600 transition-all duration-150 적용 완료
- [x] 단위 테스트 — `lib/matching-logic.test.ts` 10개 케이스 통과
- [x] 단위 테스트 — `lib/kakao-deeplink.test.ts` 5개 케이스 통과
- [ ] 통합 테스트 — 트랙 B 매칭 신청 → 대기 → 그룹 확정 → 채팅방 이동 전체 플로우 (Supabase 설정 후 진행)
