"use client";

import { useEffect } from "react";
import {
  connectSocket,
  type RealtimeNotification,
} from "@/lib/socket/socket-client";

export function useNotificationSocket(
  enabled: boolean,
  onNotification: (notification: RealtimeNotification) => void,
) {
  useEffect(() => {
    if (!enabled) return;

    // Connect here as well so the listener is registered even when the
    // notification UI mounts before the AuthProvider's socket effect runs.
    const socket = connectSocket();
    if (!socket) return;

    socket.on("notification:new", onNotification);

    return () => {
      socket.off("notification:new", onNotification);
    };
  }, [enabled, onNotification]);
}
