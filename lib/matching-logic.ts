import type { MatchingRequest } from "@/types";

export function canFormGroup(requests: Pick<MatchingRequest, "min_passengers">[]): boolean {
  if (requests.length === 0) return false;
  const total = requests.length;
  const maxMin = Math.max(...requests.map((r) => r.min_passengers));
  return total >= maxMin;
}

export function getRepresentative(requests: Pick<MatchingRequest, "user_id" | "applied_at">[]): string {
  return requests.reduce((earliest, r) =>
    r.applied_at < earliest.applied_at ? r : earliest
  ).user_id;
}
