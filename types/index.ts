export interface User {
  id: string;
  name: string;
  department: string;
  created_at: string;
}

export interface MatchingRequest {
  id: string;
  user_id: string;
  destination: DestinationId;
  min_passengers: MinPassengers;
  status: MatchingStatus;
  room_id: string | null;
  applied_at: string;
}

export interface Room {
  id: string;
  destination: DestinationId;
  status: RoomStatus;
  representative_user_id: string;
  taxi_number: string | null;
  account_number: string | null;
  created_at: string;
}

export interface RoomMember {
  room_id: string;
  user_id: string;
}

export interface Message {
  id: string;
  room_id: string;
  user_id: string | null;
  content: string;
  message_type: MessageType;
  created_at: string;
}

export type DestinationId = "sillim2" | "nakseong4" | "sinseong";
export type MinPassengers = 2 | 3 | 4;
export type MatchingStatus = "waiting" | "matched" | "cancelled";
export type RoomStatus = "active" | "closed";
export type MessageType = "user" | "system" | "kakao_link" | "taxi_info" | "account_info";
