"use client";

import { useEffect } from "react";
import {
  getSocket,
  type RealtimeNotification,
} from "@/lib/socket/socket-client";

export function useNotificationSocket(
  onNotification: (notification: RealtimeNotification) => void,
) {
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    socket.on("notification:new", onNotification);

    return () => {
      socket.off("notification:new", onNotification);
    };
  }, [onNotification]);
}
