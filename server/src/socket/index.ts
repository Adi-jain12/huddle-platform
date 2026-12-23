import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import type { Server as HttpServer } from "node:http";
import { db } from "../prisma/db.js";

type AccessTokenPayload = {
  sub: string;
};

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
  createdAt: Date | string;
  updatedAt: Date | string;
};

let io: Server | null = null;

export function initializeSocket(httpServer: HttpServer) {
  const clientUrl = process.env.CLIENT_URL;
  if (!clientUrl) {
    throw new Error("CLIENT_URL is not configured.");
  }

  io = new Server(httpServer, {
    cors: {
      origin: clientUrl,
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      const secret = process.env.JWT_ACCESS_SECRET;

      if (typeof token !== "string" || !secret) {
        return next(new Error("UNAUTHENTICATED"));
      }

      const decoded = jwt.verify(token, secret, {
        algorithms: ["HS256"],
      }) as AccessTokenPayload;

      if (typeof decoded.sub !== "string") {
        return next(new Error("UNAUTHENTICATED"));
      }

      const user = await db.orm.public.User
        .whereUnique({ id: decoded.sub })
        .select("id")
        .first();

      if (!user) {
        return next(new Error("UNAUTHENTICATED"));
      }

      socket.data.userId = user.id;
      next();
    } catch {
      next(new Error("UNAUTHENTICATED"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.data.userId as string;
    socket.join(`user:${userId}`);
  });

  return io;
}

export function emitNotification(notification: RealtimeNotification) {
  if (!io) {
    return;
  }

  io.to(`user:${notification.recipientId}`).emit(
    "notification:new",
    notification,
  );
}
