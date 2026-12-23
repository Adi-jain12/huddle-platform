import { io, type Socket } from "socket.io-client";
import { tokenManager } from "@/lib/apollo/token-manager";

export type RealtimeNotification = {
  id: string;
  recipientId: string;
  actorId: string | null;
  activityId: string | null;
  participationId: string | null;
  type: "ACTIVITY_JOIN_REQUEST" | "JOIN_REQUEST_APPROVED" | "JOIN_REQUEST_REJECTED";
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
};

type ServerToClientEvents = {
  "notification:new": (notification: RealtimeNotification) => void;
};

type ClientToServerEvents = Record<string, never>;

let socket: Socket<ServerToClientEvents, ClientToServerEvents> | null = null;

function getSocketUrl() {
  const endpoint = process.env.NEXT_PUBLIC_GRAPHQL_URL;
  if (!endpoint) {
    throw new Error("NEXT_PUBLIC_GRAPHQL_URL is not configured.");
  }

  return new URL(endpoint).origin;
}

export function connectSocket() {
  const token = tokenManager.getAccessToken();
  if (!token) return null;

  if (!socket) {
    socket = io(getSocketUrl(), {
      autoConnect: false,
      withCredentials: true,
      auth: (callback) => {
        callback({ token: tokenManager.getAccessToken() });
      },
      reconnection: true,
    });
  }

  if (!socket.connected) {
    socket.connect();
  }

  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
}

export function getSocket() {
  return socket;
}
