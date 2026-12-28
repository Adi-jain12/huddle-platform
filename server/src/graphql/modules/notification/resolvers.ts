import type { GraphQLContext } from "../../context.js";
import { requireAuth } from "../../utils.js";
import {
  getMyNotifications,
  getUnreadNotificationCount,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  savePushSubscription,
  removePushSubscription,
} from "./service.js";

export const notificationResolvers = {
  Query: {
    myNotifications: (
      _parent: unknown,
      args: { limit?: number; offset?: number },
      context: GraphQLContext,
    ) => {
      const user = requireAuth(context);
      const limit = Math.min(Math.max(args.limit ?? 20, 1), 50);
      const offset = Math.max(args.offset ?? 0, 0);

      return getMyNotifications(user.id, context.db, limit, offset);
    },

    unreadNotificationCount: (
      _parent: unknown,
      _args: unknown,
      context: GraphQLContext,
    ) => {
      const user = requireAuth(context);
      return getUnreadNotificationCount(user.id, context.db);
    },
  },

  Mutation: {
    savePushSubscription: async (
      _parent: unknown,
      args: { input: { endpoint: string; p256dh: string; auth: string; expirationTime?: string | null; userAgent?: string | null } },
      context: GraphQLContext,
    ) => {
      const user = requireAuth(context);
      await savePushSubscription(user.id, args.input, context.db);
      return true;
    },

    removePushSubscription: async (
      _parent: unknown,
      args: { endpoint: string },
      context: GraphQLContext,
    ) => {
      const user = requireAuth(context);
      return removePushSubscription(user.id, args.endpoint, context.db);
    },

    markNotificationAsRead: (
      _parent: unknown,
      args: { id: string },
      context: GraphQLContext,
    ) => {
      const user = requireAuth(context);
      return markNotificationAsRead(args.id, user.id, context.db);
    },

    markAllNotificationsAsRead: (
      _parent: unknown,
      _args: unknown,
      context: GraphQLContext,
    ) => {
      const user = requireAuth(context);
      return markAllNotificationsAsRead(user.id, context.db);
    },
  },

  Notification: {
    createdAt: (parent: { createdAt: Date }) =>
      parent.createdAt.toISOString(),

    updatedAt: (parent: { updatedAt: Date }) =>
      parent.updatedAt.toISOString(),
  },
};
