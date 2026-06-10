import type { DestinationId } from "@/types";

export const DEPARTURE = {
  id: "bbq",
  name: "공대 BBQ 앞",
  lat: 37.4580,
  lng: 126.9516,
} as const;

export const DESTINATIONS: Record<DestinationId, { name: string; lat: number; lng: number }> = {
  sillim2:   { name: "서울대입구역 2번출구", lat: 37.4811, lng: 126.9527 },
  nakseong4: { name: "낙성대역 4번출구",    lat: 37.4750, lng: 126.9640 },
  sinseong:  { name: "신성초등학교",         lat: 37.4692, lng: 126.9542 },
};

export const MORNING_SLOTS = ["08:00", "08:30", "09:00", "09:30"] as const;
export const EVENING_SLOTS = ["17:30", "18:00", "18:30", "19:00"] as const;
export const ALL_SLOTS = [...MORNING_SLOTS, ...EVENING_SLOTS] as const;

export const DEPARTMENTS = [
  "경제학부", "공과대학", "교육학과", "국어국문학과", "기계공학부",
  "농경제사회학부", "물리천문학부", "법학전문대학원", "보건대학원",
  "사범대학", "사회복지학과", "사회학과", "산업공학과", "생명과학부",
  "수리과학부", "수의과대학", "심리학과", "언론정보학과", "역사학부",
  "의과대학", "인류학과", "인문학부", "전기정보공학부", "전자공학부",
  "정치외교학부", "지구환경과학부", "지리학과", "컴퓨터공학부",
  "통계학과", "화학부", "화학생물공학부", "환경대학원", "기타",
] as const;
