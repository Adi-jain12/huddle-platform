"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { Bell, CheckCheck, CircleCheck, CircleX, LoaderCircle, UserRoundPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  MARK_ALL_NOTIFICATIONS_AS_READ,
  MARK_NOTIFICATION_AS_READ,
  MY_NOTIFICATIONS,
  UNREAD_NOTIFICATION_COUNT,
  type NotificationItem,
} from "@/lib/graphql/operations/notifications";
import { useNotificationSocket } from "@/hooks/use-notification-socket";
import { useAuthContext } from "@/providers/auth-provider";


function NotificationTypeIcon({ type }: { type: NotificationItem["type"] }) {
  switch (type) {
    case "ACTIVITY_JOIN_REQUEST":
      return (
        <span className="notification-type-icon notification-type-icon-request" aria-hidden="true">
          <UserRoundPlus size={18} strokeWidth={1.9} />
        </span>
      );
    case "JOIN_REQUEST_APPROVED":
      return (
        <span className="notification-type-icon notification-type-icon-approved" aria-hidden="true">
          <CircleCheck size={18} strokeWidth={1.9} />
        </span>
      );
    case "JOIN_REQUEST_REJECTED":
      return (
        <span className="notification-type-icon notification-type-icon-rejected" aria-hidden="true">
          <CircleX size={18} strokeWidth={1.9} />
        </span>
      );
  }
}

function formatNotificationDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default function NotificationBell() {
  const router = useRouter();
  const { status } = useAuthContext();
  const isAuthenticated = status === "authenticated";
  const containerRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const {
    data: notificationsData,
    loading,
    error,
    refetch: refetchNotifications,
  } = useQuery(MY_NOTIFICATIONS, {
    variables: { limit: 20, offset: 0 },
    skip: !isAuthenticated,
    fetchPolicy: "cache-and-network",
    nextFetchPolicy: "cache-first",
  });

  const {
    data: unreadData,
    refetch: refetchUnreadCount,
  } = useQuery(UNREAD_NOTIFICATION_COUNT, {
    skip: !isAuthenticated,
    fetchPolicy: "cache-and-network",
  });

  const [markAsRead] = useMutation(MARK_NOTIFICATION_AS_READ);
  const [markAllAsRead, { loading: isMarkingAllRead }] = useMutation(
    MARK_ALL_NOTIFICATIONS_AS_READ,
  );

  const notifications = notificationsData?.myNotifications ?? [];
  const unreadCount = unreadData?.unreadNotificationCount ?? 0;

  const refreshNotifications = useCallback(() => {
    void Promise.all([refetchNotifications(), refetchUnreadCount()]);
  }, [refetchNotifications, refetchUnreadCount]);

  const handleNewNotification = useCallback(() => {
    refreshNotifications();
  }, [refreshNotifications]);

  useNotificationSocket(isAuthenticated, handleNewNotification);

  useEffect(() => {
    if (isOpen && isAuthenticated) refreshNotifications();
  }, [isOpen, isAuthenticated, refreshNotifications]);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: MouseEvent) {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  async function handleNotificationClick(notification: NotificationItem) {
    if (!notification.isRead) {
      try {
        await markAsRead({ variables: { id: notification.id } });
        refreshNotifications();
      } catch (mutationError) {
        console.error("Could not mark notification as read.", mutationError);
      }
    }

    setIsOpen(false);
    if (notification.type === "ACTIVITY_JOIN_REQUEST" && notification.activityId) {
      router.push(`/host/requests`);
    }
    if (notification.type === "JOIN_REQUEST_APPROVED" || notification.type === "JOIN_REQUEST_REJECTED") {
      if (notification.activityId) {
        router.push(`/activities/${notification.activityId}`);
      }
    }
  }
  

  async function handleMarkAllAsRead() {
    try {
      await markAllAsRead();
      refreshNotifications();
    } catch (mutationError) {
      console.error("Could not mark all notifications as read.", mutationError);
    }
  }

  if (!isAuthenticated) return null;

  return (
    <div className="notification-menu" ref={containerRef}>
      <button
        aria-expanded={isOpen}
        aria-label={
          unreadCount > 0
            ? `Notifications, ${unreadCount} unread`
            : "Notifications"
        }
        aria-haspopup="dialog"
        className="notification-trigger"
        onClick={() => setIsOpen((current) => !current)}
        type="button"
      >
        <Bell aria-hidden="true" size={19} strokeWidth={1.8} />
        {unreadCount > 0 && (
          <span aria-label={`${unreadCount} unread`} className="notification-count">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <section
          aria-label="Notifications"
          className="notification-popover ui-dropdown-menu"
          role="dialog"
        >
          <header className="notification-popover-header">
            <div>
              <h2>Notifications</h2>
            </div>
            <button
              aria-label="Close notifications"
              className="notification-close"
              onClick={() => setIsOpen(false)}
              type="button"
            >
              ×
            </button>
          </header>

          {unreadCount > 0 && (
            <button
              className="notification-mark-all"
              disabled={isMarkingAllRead}
              onClick={() => void handleMarkAllAsRead()}
              type="button"
            >
              {isMarkingAllRead ? (
                <LoaderCircle aria-hidden="true" className="notification-spinner" size={14} />
              ) : (
                <CheckCheck aria-hidden="true" size={14} />
              )}
              Mark all as read
            </button>
          )}

          <div className="notification-list">
            {loading && notifications.length === 0 ? (
              <div className="notification-state" role="status">
                <LoaderCircle aria-hidden="true" className="notification-spinner" size={19} />
                <span>Loading notifications…</span>
              </div>
            ) : error && notifications.length === 0 ? (
              <div className="notification-state notification-state-error" role="alert">
                Couldn’t load notifications.
                <button onClick={() => refreshNotifications()} type="button">
                  Try again
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="notification-empty">
                <span className="notification-empty-icon">
                  <Bell aria-hidden="true" size={20} />
                </span>
                <strong>No notifications yet</strong>
                <p>We’ll let you know when there’s something new.</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <button
                  className={`notification-item${notification.isRead ? "" : " notification-item-unread"}`}
                  key={notification.id}
                  onClick={() => void handleNotificationClick(notification)}
                  type="button"
                >
                  <NotificationTypeIcon type={notification.type} />
                  <span className="notification-item-copy">
                    <strong>{notification.title}</strong>
                    <span>{notification.message}</span>
                    <time dateTime={notification.createdAt}>
                      {formatNotificationDate(notification.createdAt)}
                    </time>
                  </span>
                </button>
              ))
            )}
          </div>
        </section>
      )}
    </div>
  );
}
