export const userTypeDefs = `#graphql
  enum ImageUploadPurpose {
    PROFILE_IMAGE
    ACTIVITY_COVER
  }

  type CloudinaryUploadSignature {
    cloudName: String!
    apiKey: String!
    timestamp: Int!
    publicId: String!
    signature: String!
    resourceType: String!
  }

  enum UserRole {
    USER
    HOST
    ADMIN
  }  

  type User {
    id: String!
    name: String!
    email: String!
    profileImage: String
  }

  input RegisterInput {
    name: String!
    email: String!
    password: String!
  }

  type RegisteredUser {
    id: ID!
    name: String!
    email: String!
    role: UserRole!
    profileImage: String
  }

  type MyProfile {
    id: ID!
    name: String!
    email: String!
    role: UserRole!
    profileImage: String
    bio: String
    location: String
  }

  input UpdateMyProfileInput {
    name: String!
    bio: String
    profileImage: String
    location: String
  }

  type RegisterPayload {
    user: RegisteredUser!
  }

  type EmailCheckResponse {
    exists: Boolean!
  }

  input LoginInput {
    email: String!
    password: String!
  }

  type LoginPayload {
    accessToken: String!
    user: RegisteredUser!
  }

  type RefreshPayload {
    accessToken: String!
    user: RegisteredUser!
  }

  type LogoutPayload {
    success: Boolean!
  }

  type Query {
    users: [User!]!
    checkEmail(email: String!): EmailCheckResponse!
    me: MyProfile!
  }

  type Mutation {
    register(input: RegisterInput!): RegisterPayload!
    login(input: LoginInput!): LoginPayload!
    refreshToken: RefreshPayload!
    logout: LogoutPayload!
    updateMyProfile(input: UpdateMyProfileInput!): MyProfile!
    createImageUploadSignature(purpose: ImageUploadPurpose!): CloudinaryUploadSignature!
  }
`;
