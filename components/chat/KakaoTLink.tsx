"use client";

import { Car } from "lucide-react";
import { DESTINATIONS } from "@/lib/constants";
import type { DestinationId } from "@/types";

interface KakaoTLinkProps {
  destinationId: DestinationId;
}

export function KakaoTLink({ destinationId }: KakaoTLinkProps) {
  const destName = DESTINATIONS[destinationId]?.name ?? destinationId;

  function handleClick() {
    const isMobile = /android|iphone|ipad|ipod/i.test(navigator.userAgent);

    if (!isMobile) {
      // 데스크탑: 바로 웹으로 이동
      window.open("https://taxi.kakao.com/", "_blank");
      return;
    }

    // 모바일: 앱 열기 시도 → 1.5초 후 앱이 없으면 웹으로 폴백
    window.location.href = "kakaot://";
    setTimeout(() => {
      if (!document.hidden) {
        window.open("https://taxi.kakao.com/", "_blank");
      }
    }, 1500);
  }

  return (
    <div className="flex justify-center">
      <button
        onClick={handleClick}
        className="bg-yellow-400 rounded-2xl px-5 py-3.5 flex items-center gap-3 shadow-sm hover:bg-yellow-300 active:bg-yellow-500 transition-colors max-w-[90%] w-full"
      >
        <Car className="w-5 h-5 text-gray-900 shrink-0" />
        <div className="flex-1 text-left">
          <p className="text-xs font-semibold text-gray-700">카카오T로 호출하기</p>
          <p className="text-sm font-bold text-gray-900">공대 BBQ 앞 → {destName}</p>
        </div>
      </button>
    </div>
  );
}
