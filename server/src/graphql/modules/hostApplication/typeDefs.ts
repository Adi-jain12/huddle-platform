export const hostApplicationTypeDefs = `#graphql
  enum HostApplicationStatus {
    PENDING
    APPROVED
    REJECTED
  }

  enum HostAccessStatus {
    ACTIVE
    SUSPENDED
    REVOKED
  }

  type HostApplicationCategory {
    id: ID!
    categoryId: ID!
    category: ActivityCategory!
  }

  type HostApplication {
    id: ID!
    motivation: String!
    hasOrganizedBefore: Boolean
    status: HostApplicationStatus!
    applicant: MyProfile!
    categories: [HostApplicationCategory!]!
    reviewedBy: MyProfile
    reviewedAt: String
    rejectionReason: String
    createdAt: String!
    updatedAt: String!
  }

  input SubmitHostApplicationInput {
    motivation: String!
    hasOrganizedBefore: Boolean!
    categoryIds: [ID!]!
  }

  type Query {
    myLatestHostApplication: HostApplication
    myHostApplicationHistory: [HostApplication!]!
    myHostProfile: HostProfile
    pendingHostApplications: [HostApplication!]!
    hostApplication(id: ID!): HostApplication
  }

  type Mutation {
    submitHostApplication(input: SubmitHostApplicationInput!): HostApplication!
    approveHostApplication(id: ID!): HostApplication!
    rejectHostApplication(id: ID!, rejectionReason: String!): HostApplication!
    suspendHost(hostUserId: ID!): HostProfile!
    revokeHostAccess(hostUserId: ID!): HostProfile!
  }

  type HostProfile {
    userId: ID!
    status: HostAccessStatus!
    createdAt: String!
    updatedAt: String!
  }
`;
