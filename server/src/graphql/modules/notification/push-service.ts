import webpush from "web-push";
import type { RealtimeNotification } from "../../../socket/index.js";

type PushSubscriptionRecord = {
  endpoint: string;
  p256dh: string;
  auth: string;
};

let vapidConfigured = false;

function configureVapid() {
  if (vapidConfigured) return true;

  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT;

  if (!publicKey || !privateKey || !subject) {
    return false;
  }

  webpush.setVapidDetails(subject, publicKey, privateKey);
  vapidConfigured = true;
  return true;
}

function getNotificationUrl(notification: RealtimeNotification) {
  if (notification.type === "ACTIVITY_JOIN_REQUEST") {
    return "/host/requests";
  }

  return notification.activityId
    ? `/activities/${encodeURIComponent(notification.activityId)}`
    : "/explore";
}

/**
 * Sends a best-effort browser push for an already-persisted notification.
 * A failed push must never roll back or fail the business operation.
 */
export async function sendPushNotification(
  notification: RealtimeNotification,
  db: any,
) {
  if (!configureVapid()) {
    return;
  }

  const subscriptions = await db.orm.public.PushSubscription
    .where({ userId: notification.recipientId })
    .select("endpoint", "p256dh", "auth")
    .all() as PushSubscriptionRecord[];

  if (subscriptions.length === 0) return;

  const payload = JSON.stringify({
    title: notification.title,
    body: notification.message,
    url: getNotificationUrl(notification),
    notificationId: notification.id,
  });

  await Promise.allSettled(
    subscriptions.map(async (subscription) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: subscription.endpoint,
            keys: {
              p256dh: subscription.p256dh,
              auth: subscription.auth,
            },
          },
          payload,
          { TTL: 60 * 60 },
        );
      } catch (error) {
        const statusCode =
          typeof error === "object" && error !== null && "statusCode" in error
            ? Number(error.statusCode)
            : null;

        // The push service says this subscription is no longer valid.
        if (statusCode === 404 || statusCode === 410) {
          await db.orm.public.PushSubscription
            .where({ endpoint: subscription.endpoint })
            .deleteAll();
          return;
        }

        console.error("Browser push delivery failed.", {
          statusCode,
          endpoint: subscription.endpoint,
        });
      }
    }),
  );
}
