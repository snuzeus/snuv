import { describe, it, expect } from "vitest";
import { canFormGroup, getRepresentative } from "./matching-logic";

describe("canFormGroup", () => {
  it("요청이 없으면 false", () => {
    expect(canFormGroup([])).toBe(false);
  });

  it("[2,3,3] → 총 3명, max 3 → 확정", () => {
    expect(canFormGroup([{ min_passengers: 2 }, { min_passengers: 3 }, { min_passengers: 3 }])).toBe(true);
  });

  it("[2,3] → 총 2명, max 3 → 대기", () => {
    expect(canFormGroup([{ min_passengers: 2 }, { min_passengers: 3 }])).toBe(false);
  });

  it("[2,2,4,4] → 총 4명, max 4 → 확정", () => {
    expect(canFormGroup([{ min_passengers: 2 }, { min_passengers: 2 }, { min_passengers: 4 }, { min_passengers: 4 }])).toBe(true);
  });

  it("[2,2,4] → 총 3명, max 4 → 대기", () => {
    expect(canFormGroup([{ min_passengers: 2 }, { min_passengers: 2 }, { min_passengers: 4 }])).toBe(false);
  });

  it("[2] → 총 1명, max 2 → 대기", () => {
    expect(canFormGroup([{ min_passengers: 2 }])).toBe(false);
  });

  it("[2,2] → 총 2명, max 2 → 확정", () => {
    expect(canFormGroup([{ min_passengers: 2 }, { min_passengers: 2 }])).toBe(true);
  });

  it("[4,4,4,4] → 총 4명, max 4 → 확정", () => {
    expect(canFormGroup([
      { min_passengers: 4 }, { min_passengers: 4 },
      { min_passengers: 4 }, { min_passengers: 4 },
    ])).toBe(true);
  });
});

describe("getRepresentative", () => {
  it("appliedAt 가장 빠른 사람이 대표자", () => {
    const requests = [
      { user_id: "b", applied_at: "2024-01-01T10:00:01Z" },
      { user_id: "a", applied_at: "2024-01-01T10:00:00Z" },
      { user_id: "c", applied_at: "2024-01-01T10:00:02Z" },
    ];
    expect(getRepresentative(requests)).toBe("a");
  });

  it("단 1명이면 그 사람이 대표자", () => {
    expect(getRepresentative([{ user_id: "x", applied_at: "2024-01-01T00:00:00Z" }])).toBe("x");
  });
});
