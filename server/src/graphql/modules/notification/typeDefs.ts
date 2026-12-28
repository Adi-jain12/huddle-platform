export const notificationTypeDefs = `#graphql
  enum NotificationType {
    ACTIVITY_JOIN_REQUEST
    JOIN_REQUEST_APPROVED
    JOIN_REQUEST_REJECTED
  }

  type Notification {
    id: ID!
    recipientId: ID!
    actorId: ID
    activityId: ID
    participationId: ID
    type: NotificationType!
    title: String!
    message: String!
    isRead: Boolean!
    createdAt: String!
    updatedAt: String!
  }

  type Query {
    myNotifications(limit: Int = 20, offset: Int = 0): [Notification!]!
    unreadNotificationCount: Int!
  }

  input PushSubscriptionInput {
    endpoint: String!
    p256dh: String!
    auth: String!
    expirationTime: String
    userAgent: String
  }

  type Mutation {
    savePushSubscription(input: PushSubscriptionInput!): Boolean!
    removePushSubscription(endpoint: String!): Boolean!

    markNotificationAsRead(id: ID!): Boolean!
    markAllNotificationsAsRead: Boolean!
  }
`;
