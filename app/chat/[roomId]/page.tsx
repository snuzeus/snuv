"use client";

import { use, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";
import { ChatBubble } from "@/components/chat/ChatBubble";
import { KakaoTLink } from "@/components/chat/KakaoTLink";
import { RepresentativeActions, type RepStep } from "@/components/chat/RepresentativeActions";
import { useChat } from "@/hooks/useChat";
import { useRequireUser } from "@/hooks/useUser";
import { DESTINATIONS } from "@/lib/constants";
import type { DestinationId, Message } from "@/types";

const MOCK_MEMBERS = [
  { userId: "m1", name: "이영희", department: "전기공학부" },
  { userId: "m2", name: "박민준", department: "컴퓨터공학부" },
];

function now() {
  return new Date().toISOString();
}

export default function ChatPage({ params }: { params: Promise<{ roomId: string }> }) {
  const { roomId } = use(params);
  const router = useRouter();
  const user = useRequireUser();
  const { sendMessage, closeRoom } = useChat(roomId);

  const [destination, setDestination] = useState<DestinationId>("nakseong4");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [step, setStep] = useState<RepStep>("taxi");
  const bottomRef = useRef<HTMLDivElement>(null);

  const allMembers = user.name
    ? [{ userId: user.userId ?? "", name: user.name, department: user.department ?? "" }, ...MOCK_MEMBERS]
    : MOCK_MEMBERS;

  useEffect(() => {
    const raw = localStorage.getItem("snuv_matching");
    const dest: DestinationId = raw ? JSON.parse(raw).destination : "nakseong4";
    setDestination(dest);

    if (!user.name) return;
    setMessages([
      { id: "sys-1", room_id: roomId, user_id: null, content: `🎉 그룹이 확정되었습니다!\n대표자: ${user.name}님`, message_type: "system", created_at: now() },
      { id: "kakao-1", room_id: roomId, user_id: null, content: dest, message_type: "kakao_link", created_at: now() },
      { id: "sys-2", room_id: roomId, user_id: null, content: `${user.name}님, 위 링크로 카카오T를 호출해주세요.\n호출 후 택시 번호를 입력해주세요.`, message_type: "system", created_at: now() },
    ]);
  }, [user.name, roomId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function addMsg(content: string, type: Message["message_type"]) {
    setMessages((prev) => [...prev, {
      id: crypto.randomUUID(), room_id: roomId,
      user_id: type === "user" ? (user.userId ?? null) : null,
      content, message_type: type, created_at: now(),
    }]);
  }

  async function handleSend() {
    if (!input.trim()) return;
    addMsg(input.trim(), "user");
    await sendMessage(input.trim(), "user");
    setInput("");
  }

  function handleShareTaxi(taxiNumber: string) {
    addMsg(`🚕 택시 번호: ${taxiNumber}`, "taxi_info");
    addMsg("총 택시비를 입력해주세요. 1인당 금액을 자동으로 계산해드립니다.", "system");
    setStep("fare");
  }

  function handleShareFare(totalFare: number, perPerson: number) {
    addMsg(
      `💰 총 택시비: ${totalFare.toLocaleString()}원\n1인당: ${perPerson.toLocaleString()}원 (${allMembers.length}명 기준)`,
      "account_info"
    );
    addMsg("계좌번호를 입력해주세요.", "system");
    setStep("account");
  }

  function handleShareAccount(accountNumber: string) {
    addMsg(`💳 계좌번호: ${accountNumber}`, "account_info");
    addMsg("위 계좌로 송금 후 대표자에게 알려주세요. 입금 확인 후 채팅방이 종료됩니다.", "system");
    setStep("done");
  }

  async function handleCloseRoom() {
    await closeRoom();
    localStorage.removeItem("snuv_matching");
    router.push("/home");
  }

  return (
    <div className="h-dvh flex flex-col bg-gray-50 max-w-[430px] mx-auto">
      {/* 헤더 */}
      <header className="h-14 bg-white border-b border-gray-100 flex items-center px-4 sticky top-0 z-50 shrink-0">
        <div className="w-9 h-9 -ml-2" />
        <div className="flex-1 ml-2">
          <p className="font-semibold text-gray-900 text-sm">
            {DESTINATIONS[destination]?.name ?? "채팅방"}
          </p>
          <p className="text-xs text-gray-500">{allMembers.map((m) => m.name).join(" · ")}</p>
        </div>
      </header>

      {/* 메시지 */}
      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3">
        {messages.map((msg) => {
          if (msg.message_type === "kakao_link") {
            return <KakaoTLink key={msg.id} destinationId={msg.content as DestinationId} />;
          }
          const sender = allMembers.find((m) => m.userId === msg.user_id);
          return (
            <ChatBubble
              key={msg.id}
              message={msg}
              senderName={sender?.name}
              isMe={msg.user_id === user.userId}
            />
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* 하단 패널 */}
      <div className="bg-white border-t border-gray-100 px-4 py-3 shrink-0 flex flex-col gap-2">
        <RepresentativeActions
          step={step}
          memberCount={allMembers.length}
          onShareTaxi={handleShareTaxi}
          onShareFare={handleShareFare}
          onShareAccount={handleShareAccount}
          onCloseRoom={handleCloseRoom}
        />
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") handleSend(); }}
            placeholder="메시지 입력..."
            className="flex-1 h-11 px-3.5 rounded-xl border border-gray-200 text-sm outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          />
          <button
            onClick={handleSend}
            className="w-11 h-11 bg-blue-600 text-white rounded-xl flex items-center justify-center hover:bg-blue-700 transition-colors shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
