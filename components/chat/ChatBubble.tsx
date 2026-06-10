import type { Message } from "@/types";

interface ChatBubbleProps {
  message: Message;
  senderName?: string;
  isMe: boolean;
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" });
}

export function ChatBubble({ message, senderName, isMe }: ChatBubbleProps) {
  if (message.message_type === "system") {
    return (
      <div className="flex justify-center">
        <div className="bg-gray-200/70 rounded-2xl px-4 py-2.5 max-w-[85%] text-center">
          <p className="text-xs text-gray-600 whitespace-pre-line">{message.content}</p>
        </div>
      </div>
    );
  }

  if (message.message_type === "taxi_info" || message.message_type === "account_info") {
    return (
      <div className="flex justify-center">
        <div className="bg-blue-50 border border-blue-100 rounded-2xl px-4 py-2.5 max-w-[85%]">
          <p className="text-sm font-semibold text-blue-900 text-center">{message.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex gap-2 ${isMe ? "flex-row-reverse" : "flex-row"}`}>
      {!isMe && (
        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600 shrink-0 mt-1">
          {senderName?.[0] ?? "?"}
        </div>
      )}
      <div className={`flex flex-col gap-1 max-w-[70%] ${isMe ? "items-end" : "items-start"}`}>
        {!isMe && <p className="text-xs text-gray-500 ml-1">{senderName}</p>}
        <div className={`px-4 py-2.5 rounded-2xl text-sm
          ${isMe ? "bg-blue-600 text-white rounded-tr-md" : "bg-white border border-gray-100 text-gray-900 rounded-tl-md"}`}>
          {message.content}
        </div>
        <p className="text-xs text-gray-400">{formatTime(message.created_at)}</p>
      </div>
    </div>
  );
}
