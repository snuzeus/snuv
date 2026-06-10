"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Loader2, MapPin } from "lucide-react";

const DESTINATIONS = [
  { id: "sillim2", label: "서울대입구역 2번출구" },
  { id: "nakseong4", label: "낙성대역 4번출구" },
  { id: "sinseong", label: "신성초등학교" },
];

const MORNING_SLOTS = ["08:00", "08:30", "09:00", "09:30"];
const EVENING_SLOTS = ["17:30", "18:00", "18:30", "19:00"];

const DAYS = ["월", "화", "수", "목", "금", "토", "일"];

export default function TrackAPage() {
  const router = useRouter();
  const [destination, setDestination] = useState("");
  const [slot, setSlot] = useState("");
  const [type, setType] = useState<"single" | "recurring">("single");
  const [recurringDays, setRecurringDays] = useState<string[]>([]);
  const [minPassengers, setMinPassengers] = useState<2 | 3>(3);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  function toggleDay(d: string) {
    setRecurringDays((prev) => prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]);
  }

  async function handleSubmit() {
    if (!destination || !slot) return;
    if (type === "recurring" && recurringDays.length === 0) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    setDone(true);
    await new Promise((r) => setTimeout(r, 1200));
    router.push("/home");
  }

  const canSubmit = destination && slot && (type === "single" || recurringDays.length > 0);

  return (
    <div className="min-h-dvh flex flex-col bg-gray-50">
      <header className="h-14 bg-white border-b border-gray-100 flex items-center px-4 sticky top-0 z-50">
        <button onClick={() => router.back()} className="w-9 h-9 flex items-center justify-center -ml-2 rounded-xl hover:bg-gray-100">
          <ArrowLeft className="w-5 h-5 text-gray-700" />
        </button>
        <h1 className="font-semibold text-gray-900 ml-2">고정 노선 예약</h1>
      </header>

      <main className="flex-1 px-4 py-5 max-w-[430px] mx-auto w-full flex flex-col gap-5">
        {/* 출발지 */}
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 flex items-center gap-3">
          <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
          <div>
            <p className="text-xs text-blue-600 font-medium">출발지 (고정)</p>
            <p className="text-sm font-semibold text-blue-900">공대 BBQ 앞</p>
          </div>
        </div>

        {/* 목적지 */}
        <section>
          <p className="text-sm font-semibold text-gray-800 mb-2.5">목적지</p>
          <div className="flex flex-col gap-2">
            {DESTINATIONS.map((d) => (
              <button
                key={d.id}
                onClick={() => setDestination(d.id)}
                className={`flex items-center justify-between px-4 h-12 rounded-xl border text-sm font-medium transition-all
                  ${destination === d.id ? "border-blue-600 bg-blue-600 text-white" : "border-gray-200 bg-white text-gray-700 hover:border-blue-300"}`}
              >
                {d.label}
                {destination === d.id && <Check className="w-4 h-4" />}
              </button>
            ))}
          </div>
        </section>

        {/* 시간 슬롯 */}
        <section>
          <p className="text-sm font-semibold text-gray-800 mb-2.5">시간 슬롯</p>
          <div className="bg-white rounded-2xl border border-gray-100 p-4 flex flex-col gap-3">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">오전</p>
            <div className="grid grid-cols-4 gap-2">
              {MORNING_SLOTS.map((s) => (
                <button key={s} onClick={() => setSlot(s)}
                  className={`h-11 rounded-xl text-sm font-semibold transition-all
                    ${slot === s ? "bg-blue-600 text-white shadow-sm" : "bg-gray-50 text-gray-700 hover:bg-blue-50 border border-gray-200"}`}>
                  {s}
                </button>
              ))}
            </div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mt-1">오후</p>
            <div className="grid grid-cols-4 gap-2">
              {EVENING_SLOTS.map((s) => (
                <button key={s} onClick={() => setSlot(s)}
                  className={`h-11 rounded-xl text-sm font-semibold transition-all
                    ${slot === s ? "bg-blue-600 text-white shadow-sm" : "bg-gray-50 text-gray-700 hover:bg-blue-50 border border-gray-200"}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 예약 유형 */}
        <section>
          <p className="text-sm font-semibold text-gray-800 mb-2.5">예약 유형</p>
          <div className="grid grid-cols-2 gap-2">
            {(["single", "recurring"] as const).map((t) => (
              <button key={t} onClick={() => setType(t)}
                className={`h-12 rounded-xl border text-sm font-semibold transition-all
                  ${type === t ? "border-blue-600 bg-blue-600 text-white" : "border-gray-200 bg-white text-gray-700 hover:border-blue-300"}`}>
                {t === "single" ? "단건 예약" : "정기 예약"}
              </button>
            ))}
          </div>
          {type === "recurring" && (
            <div className="mt-3 flex gap-1.5">
              {DAYS.map((d) => (
                <button key={d} onClick={() => toggleDay(d)}
                  className={`flex-1 h-10 rounded-xl text-xs font-bold transition-all
                    ${recurringDays.includes(d) ? "bg-blue-600 text-white" : "bg-white border border-gray-200 text-gray-600"}`}>
                  {d}
                </button>
              ))}
            </div>
          )}
          {type === "recurring" && (
            <p className="text-xs text-blue-600 mt-2 text-center">정기 예약 시 매칭 우선순위 +1 가중치 부여</p>
          )}
        </section>

        {/* 최소 인원 */}
        <section>
          <p className="text-sm font-semibold text-gray-800 mb-2.5">최소 승차 인원</p>
          <div className="grid grid-cols-2 gap-2">
            {([2, 3] as const).map((n) => (
              <button key={n} onClick={() => setMinPassengers(n)}
                className={`h-12 rounded-xl border text-sm font-semibold transition-all flex items-center justify-center gap-1.5
                  ${minPassengers === n ? "border-blue-600 bg-blue-600 text-white" : "border-gray-200 bg-white text-gray-700 hover:border-blue-300"}`}>
                {n}인 이상
              </button>
            ))}
          </div>
        </section>

        {/* 예약 버튼 */}
        <button
          onClick={handleSubmit}
          disabled={!canSubmit || loading}
          className={`h-14 rounded-2xl font-bold text-base transition-all flex items-center justify-center gap-2
            ${done ? "bg-green-500 text-white" : canSubmit ? "bg-blue-600 hover:bg-blue-700 text-white" : "bg-gray-200 text-gray-400"}
            disabled:cursor-not-allowed`}
        >
          {done ? (
            <><Check className="w-5 h-5" /> 예약 완료!</>
          ) : loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : "예약하기"}
        </button>
      </main>
    </div>
  );
}
