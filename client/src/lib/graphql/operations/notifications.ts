import { gql, type TypedDocumentNode } from "@apollo/client";

export type NotificationType =
  | "ACTIVITY_JOIN_REQUEST"
  | "JOIN_REQUEST_APPROVED"
  | "JOIN_REQUEST_REJECTED";

export type NotificationItem = {
  id: string;
  recipientId: string;
  actorId: string | null;
  activityId: string | null;
  participationId: string | null;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
};

export type MyNotificationsData = {
  myNotifications: NotificationItem[];
};

export type MyNotificationsVariables = {
  limit?: number;
  offset?: number;
};

export type UnreadNotificationCountData = {
  unreadNotificationCount: number;
};

export type MarkNotificationAsReadData = {
  markNotificationAsRead: boolean;
};

export type MarkNotificationAsReadVariables = {
  id: string;
};

export type MarkAllNotificationsAsReadData = {
  markAllNotificationsAsRead: boolean;
};

export const MY_NOTIFICATIONS: TypedDocumentNode<
  MyNotificationsData,
  MyNotificationsVariables
> = gql`
  query MyNotifications($limit: Int = 20, $offset: Int = 0) {
    myNotifications(limit: $limit, offset: $offset) {
      id
      recipientId
      actorId
      activityId
      participationId
      type
      title
      message
      isRead
      createdAt
      updatedAt
    }
  }
`;

export const UNREAD_NOTIFICATION_COUNT: TypedDocumentNode<
  UnreadNotificationCountData,
  Record<string, never>
> = gql`
  query UnreadNotificationCount {
    unreadNotificationCount
  }
`;

export const MARK_NOTIFICATION_AS_READ: TypedDocumentNode<
  MarkNotificationAsReadData,
  MarkNotificationAsReadVariables
> = gql`
  mutation MarkNotificationAsRead($id: ID!) {
    markNotificationAsRead(id: $id)
  }
`;

export const MARK_ALL_NOTIFICATIONS_AS_READ: TypedDocumentNode<
  MarkAllNotificationsAsReadData,
  Record<string, never>
> = gql`
  mutation MarkAllNotificationsAsRead {
    markAllNotificationsAsRead
  }
`;
