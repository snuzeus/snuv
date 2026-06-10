"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useMatchingStore } from "@/stores/matchingStore";
import { useUserStore } from "@/stores/userStore";
import type { DestinationId, MinPassengers } from "@/types";

const STORAGE_KEY = "snuv_matching";

export interface WaitingEntry {
  id: string;
  user_id: string;
  min_passengers: MinPassengers;
  applied_at: string;
  users: { name: string; department: string } | null;
}

export function useMatching() {
  const router = useRouter();
  const store = useMatchingStore();
  const { userId } = useUserStore();
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const waitingChannelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  async function applyMatching(destination: DestinationId, minPassengers: MinPassengers) {
    const effectiveUserId = userId ?? (() => {
      const raw = localStorage.getItem("snuv_user");
      return raw ? (JSON.parse(raw) as { userId: string }).userId : null;
    })();

    try {
      if (!effectiveUserId) throw new Error("userId가 없습니다. 다시 로그인해주세요.");

      // 이전 세션에서 남은 waiting 요청 정리
      await supabase
        .from("matching_requests")
        .update({ status: "cancelled" })
        .eq("user_id", effectiveUserId)
        .eq("status", "waiting");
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

  // 내 요청이 다른 사람에 의해 matched 처리됐을 때 감지
  function subscribeToMatching(requestId: string, onMatched: (roomId: string) => void) {
    channelRef.current = supabase
      .channel(`mr:${requestId}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "matching_requests", filter: `id=eq.${requestId}` },
        async (payload) => {
          const row = payload.new as { status: string; room_id: string };
          if (row.status !== "matched" || !row.room_id) return;

          // rooms에서 representative_user_id를 읽어 localStorage에 저장
          const { data: roomData } = await supabase
            .from("rooms")
            .select("representative_user_id")
            .eq("id", row.room_id)
            .single();
          if (roomData?.representative_user_id) {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
              localStorage.setItem(STORAGE_KEY, JSON.stringify({
                ...JSON.parse(raw),
                representativeId: roomData.representative_user_id,
              }));
            }
          }

          onMatched(row.room_id);
        }
      )
      .subscribe();
  }

  function subscribeToWaitingList(
    destination: DestinationId,
    onUpdate: (entries: WaitingEntry[]) => void
  ) {
    async function fetch() {
      try {
        // 30분 이내 요청만 유효 — 이전 세션의 stale waiting 요청 무시
        const cutoff = new Date(Date.now() - 30 * 60 * 1000).toISOString();
        const { data } = await supabase
          .from("matching_requests")
          .select("id, user_id, min_passengers, applied_at, users(name, department)")
          .eq("destination", destination)
          .eq("status", "waiting")
          .gte("applied_at", cutoff)
          .order("applied_at", { ascending: true });
        if (data) onUpdate(data as unknown as WaitingEntry[]);
      } catch { /* Supabase 미설정 무시 */ }
    }

    fetch();

    if (waitingChannelRef.current) supabase.removeChannel(waitingChannelRef.current);
    waitingChannelRef.current = supabase
      .channel(`wl:${destination}:${Date.now()}`)
      .on("postgres_changes", {
        event: "*",
        schema: "public",
        table: "matching_requests",
        filter: `destination=eq.${destination}`,
      }, () => fetch())
      .subscribe();
  }

  async function confirmGroup(
    destination: DestinationId,
    waitingRequests: WaitingEntry[],
    currentUserId: string,
    myRequestId: string
  ): Promise<{ roomId: string; representativeId: string }> {
    const sorted = [...waitingRequests].sort(
      (a, b) => new Date(a.applied_at).getTime() - new Date(b.applied_at).getTime()
    );
    const repUserId = sorted[0]?.user_id ?? currentUserId;
    const groupIds = waitingRequests.map((r) => r.id);

    // 1) 이 그룹의 요청 중 이미 room_id가 세팅된 게 있으면 재사용 (동시 실행 대비)
    const { data: alreadyClaimed } = await supabase
      .from("matching_requests")
      .select("room_id")
      .in("id", groupIds)
      .not("room_id", "is", null)
      .limit(1)
      .maybeSingle();

    if (alreadyClaimed?.room_id) {
      await supabase
        .from("room_members")
        .upsert({ room_id: alreadyClaimed.room_id, user_id: currentUserId }, { onConflict: "room_id,user_id" });
      return { roomId: alreadyClaimed.room_id, representativeId: repUserId };
    }

    // 2) INSERT 전에 이전 세션의 stale active 방을 먼저 닫아 unique 충돌 방지
    await supabase
      .from("rooms")
      .update({ status: "closed" })
      .eq("destination", destination)
      .eq("status", "active");

    // 3) 새 방 생성
    const { data: inserted, error: insertError } = await supabase
      .from("rooms")
      .insert({ destination, representative_user_id: repUserId })
      .select("id");

    let roomId: string | null = null;

    if (insertError || !inserted?.length) {
      // race condition: 다른 클라이언트가 동시에 방을 만드는 중 — 최대 3초 폴링
      for (let i = 0; i < 6; i++) {
        await new Promise((r) => setTimeout(r, 500));
        const { data } = await supabase
          .from("matching_requests")
          .select("room_id")
          .in("id", groupIds)
          .not("room_id", "is", null)
          .limit(1)
          .maybeSingle();
        if (data?.room_id) { roomId = data.room_id; break; }
      }
      if (!roomId) throw new Error(`룸 생성 실패: ${insertError?.message ?? "데이터 없음"}`);
    } else {
      roomId = inserted[0].id;
    }

    // 그룹 전원을 room_members에 추가
    await supabase
      .from("room_members")
      .upsert(
        waitingRequests.map((r) => ({ room_id: roomId!, user_id: r.user_id })),
        { onConflict: "room_id,user_id" }
      );

    await supabase
      .from("matching_requests")
      .update({ status: "matched", room_id: roomId })
      .in("id", groupIds);

    return { roomId: roomId!, representativeId: repUserId };
  }

  function unsubscribe() {
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }
    if (waitingChannelRef.current) {
      supabase.removeChannel(waitingChannelRef.current);
      waitingChannelRef.current = null;
    }
  }

  useEffect(() => () => { unsubscribe(); }, []);

  return { ...store, applyMatching, cancelMatching, subscribeToMatching, subscribeToWaitingList, confirmGroup, unsubscribe };
}
