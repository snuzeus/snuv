"use client";

import { useState } from "react";
import { Check, Users, MapPin } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DESTINATIONS } from "@/lib/constants";
import type { DestinationId, MinPassengers } from "@/types";

interface MatchingFormProps {
  onSubmit: (destination: DestinationId, minPassengers: MinPassengers) => Promise<void>;
  loading?: boolean;
}

const DEST_IDS = Object.keys(DESTINATIONS) as DestinationId[];

export function MatchingForm({ onSubmit, loading }: MatchingFormProps) {
  const [destination, setDestination] = useState<DestinationId | "">("");
  const [minPassengers, setMinPassengers] = useState<MinPassengers | null>(null);

  async function handleSubmit() {
    if (!destination || !minPassengers) return;
    await onSubmit(destination, minPassengers);
  }

  const canSubmit = destination && minPassengers;

  return (
    <div className="flex flex-col gap-5">
      {/* 출발지 */}
      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 flex items-center gap-3">
        <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
        <div>
          <p className="text-xs text-blue-600 font-medium">탑승지 (고정)</p>
          <p className="text-sm font-semibold text-blue-900">공대 BBQ 앞</p>
        </div>
      </div>

      {/* 목적지 */}
      <section>
        <p className="text-sm font-semibold text-gray-800 mb-2.5">목적지</p>
        <div className="flex flex-col gap-2">
          {DEST_IDS.map((id) => (
            <button
              key={id}
              onClick={() => setDestination(id)}
              className={`flex items-center justify-between px-4 h-12 rounded-xl border text-sm font-medium transition-all
                ${destination === id
                  ? "border-blue-600 bg-blue-600 text-white ring-2 ring-blue-200"
                  : "border-gray-200 bg-white text-gray-700 hover:border-blue-300"}`}
            >
              {DESTINATIONS[id].name}
              {destination === id && <Check className="w-4 h-4" />}
            </button>
          ))}
        </div>
      </section>

      {/* 최소 인원 */}
      <section>
        <div className="flex items-center gap-2 mb-2.5">
          <Users className="w-4 h-4 text-gray-600" />
          <p className="text-sm font-semibold text-gray-800">최소 승차 인원</p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {([2, 3, 4] as MinPassengers[]).map((n) => (
            <button
              key={n}
              onClick={() => setMinPassengers(n)}
              className={`h-14 rounded-xl border text-sm font-bold transition-all flex flex-col items-center justify-center
                ${minPassengers === n
                  ? "border-blue-600 bg-blue-600 text-white ring-2 ring-blue-200"
                  : "border-gray-200 bg-white text-gray-700 hover:border-blue-300"}`}
            >
              <span className="text-xl font-black">{n}</span>
              <span className="text-xs opacity-75">인 이상</span>
            </button>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-2 text-center">
          내가 설정한 최소 인원 조건이 충족되면 그룹이 확정됩니다
        </p>
      </section>

      <Button fullWidth loading={loading} disabled={!canSubmit} onClick={handleSubmit} className="h-14 text-base rounded-2xl shadow-lg shadow-blue-200">
        매칭 신청하기
      </Button>
    </div>
  );
}
