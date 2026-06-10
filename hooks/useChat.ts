"use client";

import { useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { useChatStore } from "@/stores/chatStore";
import { useUserStore } from "@/stores/userStore";
import type { Message, MessageType } from "@/types";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function useChat(roomId: string) {
  const store = useChatStore();
  const { userId } = useUserStore();
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const isRealRoom = UUID_RE.test(roomId);

  async function loadMessages() {
    if (!isRealRoom) return;
    try {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("room_id", roomId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      store.setMessages(data as Message[]);
    } catch { /* Supabase 미설정 — 초기 메시지는 페이지에서 직접 세팅 */ }
  }

  function subscribeToMessages() {
    if (!isRealRoom) return;
    channelRef.current = supabase
      .channel(`chat:${roomId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `room_id=eq.${roomId}` },
        (payload) => { store.addMessage(payload.new as Message); }
      )
      .subscribe();
  }

  async function sendMessage(content: string, messageType: MessageType = "user") {
    const localMsg: Message = {
      id: crypto.randomUUID(),
      room_id: roomId,
      user_id: userId ?? null,
      content,
      message_type: messageType,
      created_at: new Date().toISOString(),
    };
    // 낙관적 업데이트: Realtime 없이도 즉시 반영
    store.addMessage(localMsg);

    if (!isRealRoom) return;
    try {
      await supabase.from("messages").insert({
        id: localMsg.id, // optimistic UUID 그대로 사용 → Realtime 중복 방지
        room_id: roomId,
        user_id: userId,
        content,
        message_type: messageType,
      });
    } catch { /* Supabase 미설정 — 로컬 메시지만 유지 */ }
  }

  async function closeRoom() {
    if (!isRealRoom) return;
    try {
      await supabase.from("rooms").update({ status: "closed" }).eq("id", roomId);
    } catch { /* Supabase 미설정 무시 */ }
  }

  useEffect(() => {
    store.setMessages([]); // 이전 방 메시지 초기화
    loadMessages();
    subscribeToMessages();
    return () => {
      if (channelRef.current) supabase.removeChannel(channelRef.current);
    };
  }, [roomId]);

  return { ...store, sendMessage, closeRoom };
}
