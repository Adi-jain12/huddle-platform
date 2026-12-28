type NotificationType =
  | "ACTIVITY_JOIN_REQUEST"
  | "JOIN_REQUEST_APPROVED"
  | "JOIN_REQUEST_REJECTED";

type CreateNotificationInput = {
  recipientId: string;
  actorId?: string | null;
  activityId?: string | null;
  participationId?: string | null;
  type: NotificationType;
  title: string;
  message: string;
};

/**
 * Persists a notification using the database client passed by the caller.
 *
 * Pass the transaction client when the notification belongs to a business
 * operation so the business change and notification are committed together.
 */
export async function createNotification(
  input: CreateNotificationInput,
  db: any,
) {
  return db.orm.public.Notification.create({
    recipientId: input.recipientId,
    actorId: input.actorId ?? null,
    activityId: input.activityId ?? null,
    participationId: input.participationId ?? null,
    type: input.type,
    title: input.title,
    message: input.message,
  });
}


export async function getMyNotifications(
  recipientId: string,
  db: any,
  limit = 20,
  offset = 0,
) {
  return db.orm.public.Notification
    .where({ recipientId })
    .orderBy([
      (notification: any) => notification.createdAt.desc(),
      (notification: any) => notification.id.desc(),
    ])
    .limit(limit)
    .offset(offset)
    .all();
}

export async function getUnreadNotificationCount(
  recipientId: string,
  db: any,
) {
  const { unreadCount } = await db.orm.public.Notification
    .where({ recipientId, isRead: false })
    .aggregate((aggregate: any) => ({
      unreadCount: aggregate.count(),
    }));

  return unreadCount;
}

export async function markNotificationAsRead(
  notificationId: string,
  recipientId: string,
  db: any,
) {
  const updatedNotification = await db.orm.public.Notification
    .where({
      id: notificationId,
      recipientId,
      isRead: false,
    })
    .update({ isRead: true });

  return Boolean(updatedNotification);
}

export async function markAllNotificationsAsRead(
  recipientId: string,
  db: any,
) {
  await db.orm.public.Notification
    .where({ recipientId, isRead: false })
    .updateAll({ isRead: true });

  return true;
}


type SavePushSubscriptionInput = {
  endpoint: string;
  p256dh: string;
  auth: string;
  expirationTime?: string | null;
  userAgent?: string | null;
};

export async function savePushSubscription(
  userId: string,
  input: SavePushSubscriptionInput,
  db: any,
) {
  const existing = await db.orm.public.PushSubscription
    .whereUnique({ endpoint: input.endpoint })
    .first();

  const values = {
    userId,
    endpoint: input.endpoint,
    p256dh: input.p256dh,
    auth: input.auth,
    expirationTime: input.expirationTime ? new Date(input.expirationTime) : null,
    userAgent: input.userAgent ?? null,
  };

  if (existing) {
    // An endpoint belongs to one browser subscription. Reassigning it to the
    // currently authenticated user also handles account changes on a device.
    return db.orm.public.PushSubscription
      .whereUnique({ id: existing.id })
      .update(values);
  }

  return db.orm.public.PushSubscription.create(values);
}

export async function removePushSubscription(
  userId: string,
  endpoint: string,
  db: any,
) {
  await db.orm.public.PushSubscription
    .where({ userId, endpoint })
    .deleteAll();
  return true;
}
