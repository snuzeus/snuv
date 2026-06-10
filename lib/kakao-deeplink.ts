import { DEPARTURE, DESTINATIONS } from "@/lib/constants";
import type { DestinationId } from "@/types";

export function buildKakaoTLink(destinationId: DestinationId): string {
  const dest = DESTINATIONS[destinationId];
  return `kakaomap://route?sp=${DEPARTURE.lat},${DEPARTURE.lng}&ep=${dest.lat},${dest.lng}&by=CAR`;
}

export function buildKakaoTWebLink(destinationId: DestinationId): string {
  const dest = DESTINATIONS[destinationId];
  return `https://map.kakao.com/link/to/${encodeURIComponent(dest.name)},${dest.lat},${dest.lng}`;
}
