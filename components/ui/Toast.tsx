"use client";

import { useToastStore } from "@/stores/toastStore";
import { CheckCircle2, XCircle, X } from "lucide-react";

export function ToastContainer() {
  const { toasts, remove } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-[390px]">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-center gap-3 px-4 py-3 rounded-2xl shadow-lg text-sm font-medium
            ${t.type === "success" ? "bg-gray-900 text-white" : ""}
            ${t.type === "error"   ? "bg-red-500 text-white"  : ""}
            ${t.type === "info"    ? "bg-blue-600 text-white" : ""}
          `}
        >
          {t.type === "success" && <CheckCircle2 className="w-4 h-4 shrink-0" />}
          {t.type === "error"   && <XCircle      className="w-4 h-4 shrink-0" />}
          <span className="flex-1">{t.message}</span>
          <button onClick={() => remove(t.id)} className="shrink-0 opacity-70 hover:opacity-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
