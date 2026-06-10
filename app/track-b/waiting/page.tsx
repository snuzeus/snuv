"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, X } from "lucide-react";
import { WaitingStatus } from "@/components/track-b/WaitingStatus";
import { useMatching, type WaitingEntry } from "@/hooks/useMatching";
import { useRequireUser } from "@/hooks/useUser";
import { DESTINATIONS } from "@/lib/constants";
import { canFormGroup } from "@/lib/matching-logic";
import type { DestinationId, MinPassengers } from "@/types";

export default function WaitingPage() {
  const router = useRouter();
  const user = useRequireUser();
  const { destination, minPassengers, cancelMatching, subscribeToMatching, subscribeToWaitingList, confirmGroup } = useMatching();
  const [dots, setDots] = useState(0);
  const [matched, setMatched] = useState(false);
  const [waitingEntries, setWaitingEntries] = useState<WaitingEntry[]>([]);
  const confirmedRef = useRef(false);

  const [localMatching, setLocalMatching] = useState<{
    destination: DestinationId;
    minPassengers: MinPassengers;
    requestId: string;
  } | null>(null);

  // 브라우저 이탈 시 매칭 취소
  useEffect(() => {
    function handleUnload() {
      const raw = localStorage.getItem("snuv_matching");
      if (!raw) return;
      const { requestId: rid } = JSON.parse(raw);
      if (rid) navigator.sendBeacon(`/api/cancel-matching?requestId=${rid}`);
      localStorage.removeItem("snuv_matching");
    }
    window.addEventListener("beforeunload", handleUnload);
    return () => window.removeEventListener("beforeunload", handleUnload);
  }, []);

  // localStorage에서 매칭 정보 로드
  useEffect(() => {
    const raw = localStorage.getItem("snuv_matching");
    if (!raw) { router.replace("/track-b"); return; }
    setLocalMatching(JSON.parse(raw));
  }, [router]);

  // 내 요청이 다른 클라이언트에 의해 matched 처리됐을 때 감지
  useEffect(() => {
    if (!localMatching?.requestId) return;
    subscribeToMatching(localMatching.requestId, (roomId) => {
      if (confirmedRef.current) return;
      confirmedRef.current = true;
      setMatched(true);
      setTimeout(() => router.push(`/chat/${roomId}`), 1500);
    });
  }, [localMatching?.requestId, router]);

  // 실시간 대기자 목록 구독
  useEffect(() => {
    if (!localMatching?.destination) return;
    subscribeToWaitingList(localMatching.destination, setWaitingEntries);
  }, [localMatching?.destination]);

  // 매칭 조건 충족 시 자동 확정
  useEffect(() => {
    if (confirmedRef.current || waitingEntries.length === 0 || !localMatching) return;
    if (!canFormGroup(waitingEntries.map(r => ({ min_passengers: r.min_passengers })))) return;

    confirmedRef.current = true;
    setMatched(true);

    const userRaw = localStorage.getItem("snuv_user");
    const currentUserId = userRaw ? (JSON.parse(userRaw) as { userId: string }).userId : null;
    if (!currentUserId) return;

    confirmGroup(
      localMatching.destination,
      waitingEntries,
      currentUserId,
      localMatching.requestId
    )
      .then(({ roomId, representativeId: repId }) => {
        // 채팅 페이지 진입 시 즉시 대표자 여부 알 수 있도록 저장
        const raw = localStorage.getItem("snuv_matching");
        if (raw) {
          localStorage.setItem("snuv_matching", JSON.stringify({
            ...JSON.parse(raw),
            representativeId: repId,
          }));
        }
        setTimeout(() => router.push(`/chat/${roomId}`), 1500);
      })
      .catch((err) => {
        console.error("[WaitingPage] confirmGroup error:", err);
        confirmedRef.current = false;
        setMatched(false);
      });
  }, [waitingEntries, localMatching, router]);

  // 점 애니메이션
  useEffect(() => {
    const id = setInterval(() => setDots((d) => (d + 1) % 4), 500);
    return () => clearInterval(id);
  }, []);

  const dest = (destination ?? localMatching?.destination) as DestinationId | undefined;
  const minP = (minPassengers ?? localMatching?.minPassengers) as MinPassengers | undefined;

  const waiters = waitingEntries.map(r => ({
    name: r.users?.name ?? "대기자",
    department: r.users?.department ?? "",
    minPassengers: r.min_passengers,
    isMe: r.user_id === user.userId,
  }));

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

            {dest && (
              waiters.length > 0
                ? <WaitingStatus destination={dest} waiters={waiters} />
                : (
                  <div className="bg-white rounded-2xl border border-gray-100 p-6 text-center text-sm text-gray-400">
                    대기자를 불러오는 중...
                  </div>
                )
            )}

            <button
              onClick={() => localMatching?.requestId ? cancelMatching(localMatching.requestId) : router.push("/home")}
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
