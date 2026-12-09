export const activityTypeDefs = `#graphql

enum ActivityStatus {
  DRAFT
  PUBLISHED
  CANCELLED
  COMPLETED
}

enum ParticipationStatus {
  PENDING
  APPROVED
  REJECTED
  WITHDRAWN
  CANCELLED
}

type ActivityCategory {
  id: ID!
  name: String!
  slug: String!
  isActive: Boolean!
}

type Activity {
  id: ID!
  title: String!
  description: String!
  coverImage: String

  locationName: String!
  address: String

  startsAt: String!
  endsAt: String

  capacity: Int!
  approvedCount: Int!

  status: ActivityStatus!

  category: ActivityCategory!
  host: User!

  createdAt: String!
  updatedAt: String!
}

input CreateActivityInput {
  title: String!
  description: String!
  coverImage: String

  categoryId: ID!

  locationName: String!
  address: String

  startsAt: String!
  endsAt: String

  capacity: Int!
}

input UpdateActivityInput {
  title: String
  description: String
  coverImage: String

  categoryId: ID

  locationName: String
  address: String

  startsAt: String
  endsAt: String

  capacity: Int
}

input GetActivitiesInput {
  categoryId: ID
  categorySlugs: [String!]
  location: String
  date: String
  startDate: String
  endDate: String
  groupSize: String
  available: Boolean
  sort: String
  limit: Int
  offset: Int
}

input GetMyHostedActivitiesInput {
  limit: Int
  offset: Int
}

type Participation {
  id: ID!
  activityId: ID!
  userId: ID!
  status: ParticipationStatus!
  createdAt: String!
  updatedAt: String!
  activity: Activity!
  user: ParticipationParticipant!
}

type ParticipationParticipant {
  id: ID!
  name: String!
  profileImage: String
  bio: String
  location: String
}

type HostParticipationRequestGroup {
  activity: Activity!
  requests: [Participation!]!
}

type Query {
  activity(id: ID!): Activity
  activityCategories: [ActivityCategory!]!
  activities(input: GetActivitiesInput): [Activity!]!
  myHostedActivities(input: GetMyHostedActivitiesInput): [Activity!]!
  myHostedParticipationRequests: [HostParticipationRequestGroup!]!
  myParticipation(activityId: ID!): Participation
  myParticipations: [Participation!]!
}

type Mutation {
  createActivity(input: CreateActivityInput!): Activity!
  updateActivity(id: ID!, input: UpdateActivityInput!): Activity!
  publishActivity(id: ID!): Activity!
  cancelActivity(id: ID!): Activity!
  requestToJoinActivity(activityId: ID!): Participation!
  approveParticipationRequest(participationId: ID!): Participation!
  rejectParticipationRequest(participationId: ID!): Participation!
}

`;
