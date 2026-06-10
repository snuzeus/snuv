"use client";

import { Users } from "lucide-react";
import { DESTINATIONS } from "@/lib/constants";
import type { DestinationId, MinPassengers } from "@/types";

interface Waiter {
  name: string;
  department: string;
  minPassengers: MinPassengers;
  isMe?: boolean;
}

interface WaitingStatusProps {
  destination: DestinationId;
  waiters: Waiter[];
}

export function WaitingStatus({ destination, waiters }: WaitingStatusProps) {
  const total = waiters.length;
  const maxMin = waiters.length > 0 ? Math.max(...waiters.map((w) => w.minPassengers)) : 0;
  const canForm = total >= maxMin && total > 0;

  return (
    <section>
      <div className="flex items-center gap-2 mb-2.5">
        <Users className="w-4 h-4 text-gray-600" />
        <p className="text-sm font-semibold text-gray-800">현재 대기자</p>
        <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
          {total}명
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {waiters.map((w, i) => (
          <div
            key={i}
            className={`bg-white rounded-xl border p-3.5 flex items-center justify-between
              ${w.isMe ? "border-blue-200 bg-blue-50/40" : "border-gray-100"}`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold
                ${w.isMe ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-600"}`}>
                {w.name[0]}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  {w.name}{w.isMe && <span className="text-xs text-blue-600 ml-1">(나)</span>}
                </p>
                <p className="text-xs text-gray-500">{w.department}</p>
              </div>
            </div>
            <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-lg">
              {w.minPassengers}인 이상
            </span>
          </div>
        ))}
      </div>

      {canForm && (
        <p className="text-xs text-green-600 font-medium text-center mt-2.5">
          ✓ 총 {total}명 — 최소 조건 충족 (max {maxMin}인)
        </p>
      )}
    </section>
  );
}
