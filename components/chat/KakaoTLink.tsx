import { Car, ExternalLink } from "lucide-react";
import { buildKakaoTLink, buildKakaoTWebLink } from "@/lib/kakao-deeplink";
import { DESTINATIONS } from "@/lib/constants";
import type { DestinationId } from "@/types";

interface KakaoTLinkProps {
  destinationId: DestinationId;
}

export function KakaoTLink({ destinationId }: KakaoTLinkProps) {
  const deepLink = buildKakaoTLink(destinationId);
  const webLink = buildKakaoTWebLink(destinationId);
  const destName = DESTINATIONS[destinationId]?.name ?? destinationId;

  return (
    <div className="flex justify-center">
      <a
        href={deepLink}
        onError={() => window.open(webLink, "_blank")}
        className="bg-yellow-400 rounded-2xl px-5 py-3.5 flex items-center gap-3 shadow-sm hover:bg-yellow-300 active:bg-yellow-500 transition-colors max-w-[90%] w-full"
      >
        <Car className="w-5 h-5 text-gray-900 shrink-0" />
        <div className="flex-1">
          <p className="text-xs font-semibold text-gray-700">카카오T로 호출하기</p>
          <p className="text-sm font-bold text-gray-900">공대 BBQ 앞 → {destName}</p>
        </div>
        <ExternalLink className="w-4 h-4 text-gray-700 shrink-0" />
      </a>
    </div>
  );
}
