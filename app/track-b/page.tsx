"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { MatchingForm } from "@/components/track-b/MatchingForm";
import { useMatching } from "@/hooks/useMatching";
import { useRequireUser } from "@/hooks/useUser";
import type { DestinationId, MinPassengers } from "@/types";

export default function TrackBPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  useRequireUser();
  const { applyMatching } = useMatching();

  async function handleSubmit(destination: DestinationId, minPassengers: MinPassengers) {
    setLoading(true);
    await applyMatching(destination, minPassengers);
  }

  return (
    <div className="min-h-dvh flex flex-col bg-gray-50">
      <header className="h-14 bg-white border-b border-gray-100 flex items-center px-4 sticky top-0 z-50">
        <button onClick={() => router.back()} className="w-9 h-9 flex items-center justify-center -ml-2 rounded-xl hover:bg-gray-100">
          <ArrowLeft className="w-5 h-5 text-gray-700" />
        </button>
        <h1 className="font-semibold text-gray-900 ml-2">실시간 매칭</h1>
        <span className="ml-2 text-xs font-medium text-orange-500 bg-orange-50 px-2 py-0.5 rounded-full">LIVE</span>
      </header>

      <main className="flex-1 px-4 py-5 max-w-[430px] mx-auto w-full">
        <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-5">
          <p className="text-xs font-semibold text-gray-500 mb-2">매칭 안내</p>
          <div className="flex flex-col gap-1.5">
            {[
              "모든 대기자의 최소 인원 조건이 충족되면 그룹 확정",
              "신청 순서 가장 빠른 분이 대표자로 선정",
              "확정 즉시 그룹 채팅방으로 자동 이동",
            ].map((t, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="w-4 h-4 bg-blue-100 text-blue-600 rounded-full text-xs flex items-center justify-center shrink-0 mt-0.5 font-bold">{i + 1}</span>
                <span className="text-xs text-gray-600">{t}</span>
              </div>
            ))}
          </div>
        </div>

        <MatchingForm onSubmit={handleSubmit} loading={loading} />
      </main>
    </div>
  );
}
