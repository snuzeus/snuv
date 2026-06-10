"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, X } from "lucide-react";
import { WaitingStatus } from "@/components/track-b/WaitingStatus";
import { useMatching } from "@/hooks/useMatching";
import { useRequireUser } from "@/hooks/useUser";
import { DESTINATIONS } from "@/lib/constants";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import type { DestinationId, MinPassengers } from "@/types";

const MOCK_WAITERS = [
  { name: "이영희", department: "전기공학부", minPassengers: 3 as MinPassengers },
  { name: "박민준", department: "컴퓨터공학부", minPassengers: 3 as MinPassengers },
];

export default function WaitingPage() {
  const router = useRouter();
  const user = useRequireUser();
  const { requestId, destination, minPassengers, cancelMatching, subscribeToMatching } = useMatching();
  const [dots, setDots] = useState(0);
  const [matched, setMatched] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(8);
  const [runDemoMatch, setRunDemoMatch] = useState(false);

  // localStorage fallback
  const [localMatching, setLocalMatching] = useState<{ destination: DestinationId; minPassengers: MinPassengers } | null>(null);

  // 브라우저 이탈 시 매칭 취소
  useEffect(() => {
    function handleUnload() {
      const raw = localStorage.getItem("snuv_matching");
      if (!raw) return;
      const { requestId: rid } = JSON.parse(raw);
      if (rid) {
        navigator.sendBeacon(`/api/cancel-matching?requestId=${rid}`);
      }
      localStorage.removeItem("snuv_matching");
    }
    window.addEventListener("beforeunload", handleUnload);
    return () => window.removeEventListener("beforeunload", handleUnload);
  }, []);

  useEffect(() => {
    const raw = localStorage.getItem("snuv_matching");
    if (!raw) { router.replace("/track-b"); return; }
    setLocalMatching(JSON.parse(raw));
  }, [router]);

  // Realtime 구독 (Supabase 설정 시 활성화)
  useEffect(() => {
    if (!requestId) return;
    subscribeToMatching(requestId, (roomId) => {
      setMatched(true);
      setTimeout(() => router.push(`/chat/${roomId}`), 1500);
    });
  }, [requestId]);

  // 점 애니메이션
  useEffect(() => {
    const id = setInterval(() => setDots((d) => (d + 1) % 4), 500);
    return () => clearInterval(id);
  }, []);

  // 데모 카운트다운
  useEffect(() => {
    if (!localMatching) return;
    const interval = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(interval);
          setMatched(true);
          setRunDemoMatch(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [localMatching]);

  // Supabase 연결 시 실제 룸 생성, 미연결 시 demo-room-001
  useEffect(() => {
    if (!runDemoMatch) return;
    (async () => {
      const matchingRaw = localStorage.getItem("snuv_matching");
      const { destination: dest, requestId: rid } = matchingRaw ? JSON.parse(matchingRaw) : {};
      const userRaw = localStorage.getItem("snuv_user");
      const currentUserId = userRaw ? (JSON.parse(userRaw) as { userId: string }).userId : null;

      if (!isSupabaseConfigured || !dest || !currentUserId) {
        setTimeout(() => router.push("/chat/demo-room-001"), 1200);
        return;
      }

      try {
        // 같은 목적지의 기존 active 룸 확인 (여러 명이 동시에 확정될 때 하나의 룸으로 합류)
        let roomId: string;
        const { data: existing } = await supabase
          .from("rooms")
          .select("id")
          .eq("destination", dest)
          .eq("status", "active")
          .maybeSingle();

        if (existing) {
          roomId = existing.id;
        } else {
          const { data: newRoom, error } = await supabase
            .from("rooms")
            .insert({ destination: dest, representative_user_id: currentUserId })
            .select("id")
            .single();
          if (error) throw error;
          roomId = newRoom.id;
        }

        await supabase
          .from("room_members")
          .upsert({ room_id: roomId, user_id: currentUserId }, { onConflict: "room_id,user_id" });

        if (rid) {
          await supabase
            .from("matching_requests")
            .update({ status: "matched", room_id: roomId })
            .eq("id", rid);
        }

        setTimeout(() => router.push(`/chat/${roomId}`), 1200);
      } catch (err) {
        console.error("[WaitingPage] demo match error:", err);
        setTimeout(() => router.push("/chat/demo-room-001"), 1200);
      }
    })();
  }, [runDemoMatch, router]);

  const dest = (destination ?? localMatching?.destination) as DestinationId | undefined;
  const minP = (minPassengers ?? localMatching?.minPassengers) as MinPassengers | undefined;

  const waiters = user.name && minP ? [
    { name: user.name, department: user.department ?? "", minPassengers: minP, isMe: true },
    ...MOCK_WAITERS,
  ] : MOCK_WAITERS;

  if (!localMatching) return null;

  return (
    <div className="min-h-dvh flex flex-col bg-gray-50">
      <header className="h-14 bg-white border-b border-gray-100 flex items-center px-4 sticky top-0 z-50">
        <button onClick={() => router.back()} className="w-9 h-9 flex items-center justify-center -ml-2 rounded-xl hover:bg-gray-100">
          <ArrowLeft className="w-5 h-5 text-gray-700" />
        </button>
        <h1 className="font-semibold text-gray-900 ml-2">매칭 대기중</h1>
        <span className="ml-2 flex gap-0.5 items-end">
          {[0, 1, 2].map((i) => (
            <span key={i} className={`w-1.5 rounded-full bg-orange-400 transition-all duration-300 ${dots > i ? "h-3" : "h-1.5"}`} />
          ))}
        </span>
      </header>

      <main className="flex-1 px-4 py-6 max-w-[430px] mx-auto w-full flex flex-col gap-5">
        {matched ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
              <span className="text-4xl">🎉</span>
            </div>
            <p className="text-xl font-bold text-gray-900">그룹 확정!</p>
            <p className="text-gray-500 text-sm">채팅방으로 이동합니다...</p>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col items-center gap-3">
              <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center text-2xl">🔍</div>
              <div className="text-center">
                <p className="font-bold text-gray-900 text-lg">동승자 찾는 중{".".repeat(dots)}</p>
                {dest && <p className="text-sm text-gray-500 mt-1">{DESTINATIONS[dest]?.name}</p>}
              </div>
              <div className="w-full bg-gray-100 rounded-xl px-4 py-2 flex items-center justify-between">
                <span className="text-xs text-gray-500">데모 자동 매칭까지</span>
                <span className="text-sm font-bold text-blue-600">{secondsLeft}초</span>
              </div>
            </div>

            {dest && minP && (
              <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4">
                <p className="text-xs font-semibold text-blue-600 mb-2">내 신청 조건</p>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-blue-900">{DESTINATIONS[dest]?.name}</span>
                  <span className="text-sm font-bold text-blue-900">{minP}인 이상</span>
                </div>
              </div>
            )}

            {dest && <WaitingStatus destination={dest} waiters={waiters} />}

            <button
              onClick={() => requestId ? cancelMatching(requestId) : router.push("/home")}
              className="h-12 rounded-xl border border-gray-200 bg-white text-gray-500 text-sm font-medium flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors"
            >
              <X className="w-4 h-4" />신청 취소
            </button>
          </>
        )}
      </main>
    </div>
  );
}
