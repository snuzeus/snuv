"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useMatchingStore } from "@/stores/matchingStore";
import { useUserStore } from "@/stores/userStore";
import type { DestinationId, MinPassengers } from "@/types";

const STORAGE_KEY = "snuv_matching";

export function useMatching() {
  const router = useRouter();
  const store = useMatchingStore();
  const { userId } = useUserStore();
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  async function applyMatching(destination: DestinationId, minPassengers: MinPassengers) {
    // store가 아직 안 올라왔을 경우 localStorage에서 직접 읽기
    const effectiveUserId = userId ?? (() => {
      const raw = localStorage.getItem("snuv_user");
      return raw ? (JSON.parse(raw) as { userId: string }).userId : null;
    })();

    try {
      if (!effectiveUserId) throw new Error("userId가 없습니다. 다시 로그인해주세요.");
      const { data, error } = await supabase
        .from("matching_requests")
        .insert({ user_id: effectiveUserId, destination, min_passengers: minPassengers })
        .select("id")
        .single();
      if (error) throw error;
      store.setMatchingRequest({ requestId: data.id, destination, minPassengers });
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ destination, minPassengers, requestId: data.id }));
    } catch (err) {
      console.error("[useMatching] applyMatching 에러:", err);
      // Supabase 미설정 — 로컬 전용 모드
      const requestId = crypto.randomUUID();
      store.setMatchingRequest({ requestId, destination, minPassengers });
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ destination, minPassengers, requestId }));
    }
    router.push("/track-b/waiting");
  }

  async function cancelMatching(requestId: string) {
    try {
      await supabase
        .from("matching_requests")
        .update({ status: "cancelled" })
        .eq("id", requestId);
    } catch { /* Supabase 미설정 무시 */ }
    localStorage.removeItem(STORAGE_KEY);
    store.clearMatching();
    router.push("/home");
  }

  function subscribeToMatching(requestId: string, onMatched: (roomId: string) => void) {
    channelRef.current = supabase
      .channel(`matching:${requestId}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "matching_requests", filter: `id=eq.${requestId}` },
        (payload) => {
          const row = payload.new as { status: string; room_id: string };
          if (row.status === "matched" && row.room_id) {
            store.setStatus("matched");
            store.setRoomId(row.room_id);
            onMatched(row.room_id);
          }
        }
      )
      .subscribe();
  }

  function unsubscribe() {
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }
  }

  useEffect(() => () => { unsubscribe(); }, []);

  return { ...store, applyMatching, cancelMatching, subscribeToMatching, unsubscribe };
}
