"use client";

import { useState } from "react";
import { Car, CreditCard, CheckCircle2, Calculator } from "lucide-react";

export type RepStep = "taxi" | "fare" | "account" | "done";

interface RepresentativeActionsProps {
  step: RepStep;
  memberCount: number;
  onShareTaxi: (taxiNumber: string) => void;
  onShareFare: (totalFare: number, perPerson: number) => void;
  onShareAccount: (accountNumber: string) => void;
  onCloseRoom: () => void;
}

export function RepresentativeActions({
  step, memberCount, onShareTaxi, onShareFare, onShareAccount, onCloseRoom,
}: RepresentativeActionsProps) {
  const [taxiInput, setTaxiInput] = useState("");
  const [fareInput, setFareInput] = useState("");
  const [accountInput, setAccountInput] = useState("");

  const perPerson = fareInput
    ? Math.ceil(Number(fareInput.replace(/,/g, "")) / memberCount)
    : null;

  function handleFareChange(value: string) {
    // 숫자만 허용, 천 단위 콤마 표시
    const numeric = value.replace(/[^0-9]/g, "");
    setFareInput(numeric ? Number(numeric).toLocaleString() : "");
  }

  if (step === "taxi") {
    return (
      <div className="flex gap-2">
        <input
          value={taxiInput}
          onChange={(e) => setTaxiInput(e.target.value)}
          placeholder="택시 번호 (예: 서울 12가 3456)"
          className="flex-1 h-10 px-3 rounded-xl border border-gray-200 text-sm outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        />
        <button
          onClick={() => { if (taxiInput.trim()) onShareTaxi(taxiInput.trim()); }}
          className="h-10 px-3.5 bg-blue-600 text-white rounded-xl text-xs font-semibold flex items-center gap-1 hover:bg-blue-700 transition-colors shrink-0"
        >
          <Car className="w-3.5 h-3.5" />공유
        </button>
      </div>
    );
  }

  if (step === "fare") {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <input
              value={fareInput}
              onChange={(e) => handleFareChange(e.target.value)}
              placeholder="총 택시비 (예: 12,000)"
              inputMode="numeric"
              className="w-full h-10 px-3 pr-7 rounded-xl border border-gray-200 text-sm outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">원</span>
          </div>
          <button
            onClick={() => {
              const total = Number(fareInput.replace(/,/g, ""));
              if (total > 0 && perPerson) onShareFare(total, perPerson);
            }}
            disabled={!perPerson}
            className="h-10 px-3.5 bg-blue-600 text-white rounded-xl text-xs font-semibold flex items-center gap-1 hover:bg-blue-700 disabled:opacity-40 transition-colors shrink-0"
          >
            <Calculator className="w-3.5 h-3.5" />계산
          </button>
        </div>
        {perPerson && (
          <div className="bg-blue-50 border border-blue-100 rounded-xl px-3 py-2 flex items-center justify-between">
            <span className="text-xs text-blue-600">1인당 금액</span>
            <span className="text-sm font-bold text-blue-700">
              {perPerson.toLocaleString()}원
            </span>
          </div>
        )}
      </div>
    );
  }

  if (step === "account") {
    return (
      <div className="flex gap-2">
        <input
          value={accountInput}
          onChange={(e) => setAccountInput(e.target.value)}
          placeholder="계좌번호 (예: 카카오 1234-5678)"
          className="flex-1 h-10 px-3 rounded-xl border border-gray-200 text-sm outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        />
        <button
          onClick={() => { if (accountInput.trim()) onShareAccount(accountInput.trim()); }}
          className="h-10 px-3.5 bg-blue-600 text-white rounded-xl text-xs font-semibold flex items-center gap-1 hover:bg-blue-700 transition-colors shrink-0"
        >
          <CreditCard className="w-3.5 h-3.5" />공유
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={onCloseRoom}
      className="w-full h-10 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-colors text-sm"
    >
      <CheckCircle2 className="w-4 h-4" />
      입금 확인 완료 · 채팅방 종료
    </button>
  );
}
