"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Car, Calendar, Zap, ChevronRight, LogOut, MapPin } from "lucide-react";

interface User { name: string; department: string; userId: string; }

export default function HomePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem("snuv_user");
    if (!raw) { router.replace("/login"); return; }
    setUser(JSON.parse(raw));
  }, [router]);

  function logout() {
    localStorage.removeItem("snuv_user");
    router.replace("/login");
  }

  if (!user) return null;

  return (
    <div className="min-h-dvh flex flex-col bg-gray-50">
      {/* 헤더 */}
      <header className="h-14 bg-white border-b border-gray-100 flex items-center justify-between px-5 sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
            <Car className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-gray-900 text-lg">SNUV</span>
        </div>
        <button onClick={logout} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors">
          <LogOut className="w-4 h-4" />
        </button>
      </header>

      <main className="flex-1 px-4 py-6 max-w-[430px] mx-auto w-full">
        {/* 환영 */}
        <div className="mb-6">
          <p className="text-gray-500 text-sm">{user.department}</p>
          <h2 className="text-2xl font-bold text-gray-900 mt-0.5">{user.name}님, 안녕하세요 👋</h2>
        </div>

        {/* 출발지 정보 */}
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 mb-6 flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shrink-0">
            <MapPin className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-xs text-blue-600 font-medium">공통 출발지</p>
            <p className="text-sm font-semibold text-blue-900">공대 BBQ 앞</p>
          </div>
        </div>

        {/* 트랙 선택 */}
        <p className="text-sm font-medium text-gray-500 mb-3">서비스 선택</p>

        <div className="flex flex-col gap-3">
          {/* 트랙 A — 출시 예정 */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4 opacity-50 cursor-not-allowed">
            <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center shrink-0">
              <Calendar className="w-6 h-6 text-gray-400" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">트랙 A</span>
                <span className="text-xs font-semibold text-orange-500 bg-orange-50 px-2 py-0.5 rounded-full">출시 예정</span>
              </div>
              <p className="font-bold text-gray-400">고정 노선 예약</p>
              <p className="text-sm text-gray-400 mt-0.5">피크타임 슬롯으로 계획적 등교</p>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-200 shrink-0" />
          </div>

          {/* 트랙 B */}
          <button
            onClick={() => router.push("/track-b")}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4 text-left hover:border-blue-200 hover:shadow-md transition-all active:scale-[0.98]"
          >
            <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center shrink-0">
              <Zap className="w-6 h-6 text-green-600" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">트랙 B</span>
                <span className="text-xs font-medium text-orange-500 bg-orange-50 px-2 py-0.5 rounded-full">실시간</span>
              </div>
              <p className="font-bold text-gray-900">실시간 매칭</p>
              <p className="text-sm text-gray-500 mt-0.5">지금 바로 동승자 찾기</p>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-300 shrink-0" />
          </button>
        </div>

        {/* 안내 */}
        <div className="mt-6 bg-gray-100 rounded-2xl p-4">
          <p className="text-xs font-semibold text-gray-600 mb-2">목적지</p>
          <div className="flex flex-col gap-1.5">
            {["서울대입구역 2번출구", "낙성대역 4번출구", "신성초등학교"].map((d) => (
              <div key={d} className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                <span className="text-sm text-gray-600">{d}</span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
