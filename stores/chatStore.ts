import { create } from "zustand";
import type { Message } from "@/types";

interface ChatState {
  roomId: string | null;
  messages: Message[];
  isRepresentative: boolean;
  setRoom: (roomId: string, isRepresentative: boolean) => void;
  addMessage: (message: Message) => void;
  setMessages: (messages: Message[]) => void;
  clearChat: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  roomId: null,
  messages: [],
  isRepresentative: false,
  setRoom: (roomId, isRepresentative) => set({ roomId, isRepresentative }),
  addMessage: (message) => set((state) => {
    if (state.messages.some((m) => m.id === message.id)) return state;
    return { messages: [...state.messages, message] };
  }),
  setMessages: (messages) => set({ messages }),
  clearChat: () => set({ roomId: null, messages: [], isRepresentative: false }),
}));
