import { create } from "zustand";
import type { DestinationId, MatchingStatus, MinPassengers } from "@/types";

interface MatchingState {
  requestId: string | null;
  destination: DestinationId | null;
  minPassengers: MinPassengers | null;
  status: MatchingStatus | null;
  roomId: string | null;
  setMatchingRequest: (req: { requestId: string; destination: DestinationId; minPassengers: MinPassengers }) => void;
  setStatus: (status: MatchingStatus) => void;
  setRoomId: (roomId: string) => void;
  clearMatching: () => void;
}

export const useMatchingStore = create<MatchingState>((set) => ({
  requestId: null,
  destination: null,
  minPassengers: null,
  status: null,
  roomId: null,
  setMatchingRequest: ({ requestId, destination, minPassengers }) =>
    set({ requestId, destination, minPassengers, status: "waiting" }),
  setStatus: (status) => set({ status }),
  setRoomId: (roomId) => set({ roomId }),
  clearMatching: () =>
    set({ requestId: null, destination: null, minPassengers: null, status: null, roomId: null }),
}));
