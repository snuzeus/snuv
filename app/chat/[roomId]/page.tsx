"use client";

import { use, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";
import { ChatBubble } from "@/components/chat/ChatBubble";
import { KakaoTLink } from "@/components/chat/KakaoTLink";
import { RepresentativeActions, type RepStep } from "@/components/chat/RepresentativeActions";
import { useChat } from "@/hooks/useChat";
import { useRequireUser } from "@/hooks/useUser";
import { supabase } from "@/lib/supabase";
import { DESTINATIONS } from "@/lib/constants";
import type { DestinationId, Message } from "@/types";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface Member {
  userId: string;
  name: string;
  department: string;
}

function now() {
  return new Date().toISOString();
}

export default function ChatPage({ params }: { params: Promise<{ roomId: string }> }) {
  const { roomId } = use(params);
  const router = useRouter();
  const user = useRequireUser();
  const { messages: chatMessages, sendMessage, closeRoom } = useChat(roomId);
  const isRealRoom = UUID_RE.test(roomId);

  const [destination, setDestination] = useState<DestinationId>("nakseong4");
  // 입장 시 시스템 메시지 (로컬 전용 — DB 저장 안 함)
  const [sysMessages, setSysMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [step, setStep] = useState<RepStep>("taxi");
  const [allMembers, setAllMembers] = useState<Member[]>([]);
  // localStorage에서 즉시 초기화 (Supabase 로드 전에도 대표자 패널 표시)
  const [representativeId, setRepresentativeId] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    const raw = localStorage.getItem("snuv_matching");
    return raw ? (JSON.parse(raw).representativeId ?? null) : null;
  });
  const [showLeaveDialog, setShowLeaveDialog] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const initRef = useRef(false);

  // 실제 룸: 멤버·대표자 로드
  useEffect(() => {
    if (!isRealRoom) return;

    async function loadRoom() {
      const { data: roomData } = await supabase
        .from("rooms")
        .select("representative_user_id, destination")
        .eq("id", roomId)
        .single();

      if (roomData) {
        setRepresentativeId(roomData.representative_user_id);
        setDestination(roomData.destination as DestinationId);
      }

      const { data: members } = await supabase
        .from("room_members")
        .select("user_id, users(name, department)")
        .eq("room_id", roomId);

      if (members) {
        setAllMembers(members.map((m) => ({
          userId: m.user_id,
          name: (m.users as unknown as { name: string; department: string } | null)?.name ?? "알 수 없음",
          department: (m.users as unknown as { name: string; department: string } | null)?.department ?? "",
        })));
      }
    }

    loadRoom();
  }, [roomId, isRealRoom]);

  // 데모 룸(demo-room-001): 본인만 멤버
  useEffect(() => {
    if (isRealRoom || !user.userId) return;
    setAllMembers([{ userId: user.userId, name: user.name ?? "나", department: user.department ?? "" }]);
    setRepresentativeId(user.userId);
  }, [isRealRoom, user.userId, user.name, user.department]);

  // localStorage에서 목적지 읽기 (fallback)
  useEffect(() => {
    const raw = localStorage.getItem("snuv_matching");
    if (raw) {
      const dest = JSON.parse(raw).destination as DestinationId;
      if (dest) setDestination(dest);
    }
  }, []);

  // 시스템 메시지 초기화 (멤버 + 대표자 로드 후 1회)
  useEffect(() => {
    if (initRef.current || !user.name || allMembers.length === 0) return;
    initRef.current = true;

    const repMember = allMembers.find((m) => m.userId === representativeId);
    const repName = repMember?.name ?? user.name;

    setSysMessages([
      {
        id: "sys-1", room_id: roomId, user_id: null,
        content: `🎉 그룹이 확정되었습니다!\n대표자: ${repName}님`,
        message_type: "system", created_at: now(),
      },
      {
        id: "kakao-1", room_id: roomId, user_id: null,
        content: destination, message_type: "kakao_link", created_at: now(),
      },
      {
        id: "sys-2", room_id: roomId, user_id: null,
        content: "위 링크로 카카오T를 호출해 주세요.\n택시 도착 후 대표자가 안내드립니다.",
        message_type: "system", created_at: now(),
      },
    ]);
  }, [user.name, allMembers, representativeId, destination, roomId]);

  // 방 종료 감지 — 모든 멤버 /home 이동
  useEffect(() => {
    if (!isRealRoom) return;
    const channel = supabase
      .channel(`room-close:${roomId}`)
      .on("postgres_changes", {
        event: "UPDATE",
        schema: "public",
        table: "rooms",
        filter: `id=eq.${roomId}`,
      }, (payload) => {
        if ((payload.new as { status: string }).status === "closed") {
          localStorage.removeItem("snuv_matching");
          router.push("/home");
        }
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [roomId, router, isRealRoom]);

  // 뒤로가기 인터셉트
  useEffect(() => {
    window.history.pushState(null, "", window.location.href);
    const handlePopState = () => {
      window.history.pushState(null, "", window.location.href);
      setShowLeaveDialog(true);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // 새 메시지 도착 시 스크롤
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [sysMessages.length, chatMessages.length]);

  const isRepresentative = !!user.userId && user.userId === representativeId;
  const allMessages = [...sysMessages, ...chatMessages];

  async function handleSend() {
    if (!input.trim()) return;
    await sendMessage(input.trim(), "user");
    setInput("");
  }

  // 대표자 액션 — sendMessage로 Supabase 저장 (모든 멤버가 Realtime으로 수신)
  function handleShareTaxi(taxiNumber: string) {
    sendMessage(`🚕 택시 번호: ${taxiNumber}`, "taxi_info");
    sendMessage("총 택시비를 입력해주세요. 1인당 금액을 자동으로 계산해드립니다.", "system");
    setStep("fare");
  }

  function handleShareFare(totalFare: number, perPerson: number) {
    sendMessage(
      `💰 총 택시비: ${totalFare.toLocaleString()}원\n1인당: ${perPerson.toLocaleString()}원 (${allMembers.length}명 기준)`,
      "account_info"
    );
    sendMessage("계좌번호를 입력해주세요.", "system");
    setStep("account");
  }

  function handleShareAccount(accountNumber: string) {
    sendMessage(`💳 계좌번호: ${accountNumber}`, "account_info");
    sendMessage("위 계좌로 송금 후 대표자에게 알려주세요. 입금 확인 후 채팅방이 종료됩니다.", "system");
    setStep("done");
  }

  async function handleCloseRoom() {
    await closeRoom();
    localStorage.removeItem("snuv_matching");
    router.push("/home");
  }

  return (
    <div className="h-dvh flex flex-col bg-gray-50 max-w-[430px] mx-auto">
      {/* 나가기 확인 팝업 */}
      {showLeaveDialog && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center">
          <div className="bg-white rounded-t-3xl w-full max-w-[430px] p-6 pb-10">
            {isRepresentative ? (
              <>
                <h2 className="font-bold text-lg text-gray-900 mb-1">채팅방 나가기</h2>
                <p className="text-sm text-gray-500 mb-6">
                  대표자가 나가면 채팅방이 종료되지 않습니다.<br />종료하려면 하단의 "채팅방 종료" 버튼을 사용하세요.
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowLeaveDialog(false)}
                    className="flex-1 h-12 rounded-xl bg-gray-100 text-gray-700 font-semibold text-sm"
                  >
                    취소
                  </button>
                  <button
                    onClick={() => { setShowLeaveDialog(false); router.push("/home"); }}
                    className="flex-1 h-12 rounded-xl bg-red-500 text-white font-semibold text-sm"
                  >
                    나가기
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2 className="font-bold text-lg text-gray-900 mb-1">채팅방 나가기 불가</h2>
                <p className="text-sm text-gray-500 mb-6">
                  대표자가 채팅방을 종료하기 전에는 나갈 수 없어요.
                </p>
                <button
                  onClick={() => setShowLeaveDialog(false)}
                  className="w-full h-12 rounded-xl bg-blue-600 text-white font-semibold text-sm"
                >
                  확인
                </button>
              </>
            )}
          </div>
        </div>
      )}
      {/* 헤더 */}
      <header className="h-14 bg-white border-b border-gray-100 flex items-center px-4 sticky top-0 z-50 shrink-0">
        <div className="w-9 h-9 -ml-2" />
        <div className="flex-1 ml-2">
          <p className="font-semibold text-gray-900 text-sm">
            {DESTINATIONS[destination]?.name ?? "채팅방"}
          </p>
          <p className="text-xs text-gray-500">
            {allMembers.length > 0
              ? allMembers.map((m) => m.name).join(" · ")
              : "멤버 불러오는 중..."}
          </p>
        </div>
      </header>

      {/* 메시지 */}
      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3">
        {allMessages.map((msg) => {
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
        {isRepresentative && (
          <RepresentativeActions
            step={step}
            memberCount={allMembers.length}
            onShareTaxi={handleShareTaxi}
            onShareFare={handleShareFare}
            onShareAccount={handleShareAccount}
            onCloseRoom={handleCloseRoom}
          />
        )}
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
