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
