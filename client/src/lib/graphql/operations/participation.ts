import { gql, type TypedDocumentNode } from "@apollo/client";
import type { GraphQLActivity } from "@/lib/graphql/operations/activities";

export type ParticipationStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "WITHDRAWN"
  | "CANCELLED";

export type ActivityParticipation = {
  status: ParticipationStatus;
};

export type HostParticipationRequest = {
  id: string;
  activityId: string;
  userId: string;
  status: ParticipationStatus;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    profileImage: string | null;
    bio: string | null;
    location: string | null;
  };
};

export type HostParticipationRequestGroup = {
  activity: {
    id: string;
    title: string;
    startsAt: string;
    capacity: number;
    approvedCount: number;
    status: "DRAFT" | "PUBLISHED" | "CANCELLED" | "COMPLETED";
  };
  requests: HostParticipationRequest[];
};

export type MyHostedParticipationRequestsData = {
  myHostedParticipationRequests: HostParticipationRequestGroup[];
};

export type ParticipationRequestReviewData = {
  approveParticipationRequest?: {
    id: string;
    activityId: string;
    userId: string;
    status: ParticipationStatus;
    createdAt: string;
    updatedAt: string;
    activity: {
      id: string;
      approvedCount: number;
    };
  };
  rejectParticipationRequest?: {
    id: string;
    activityId: string;
    userId: string;
    status: ParticipationStatus;
    createdAt: string;
    updatedAt: string;
    activity: {
      id: string;
      approvedCount: number;
    };
  };
};

export type MyActivityDetails = Pick<
  GraphQLActivity,
  "id" | "title" | "coverImage" | "locationName" | "startsAt" | "category" | "host"
>;

export type MyActivityParticipation = ActivityParticipation & {
  id: string;
  activityId: string;
  createdAt: string;
  updatedAt: string;
  activity: MyActivityDetails;
};

export type MyParticipationsData = {
  myParticipations: MyActivityParticipation[];
};

export type MyParticipationData = {
  myParticipation:
    | (ActivityParticipation & { id: string; activityId: string })
    | null;
};

export type ParticipationVariables = {
  activityId: string;
};

export type RequestToJoinActivityData = {
  requestToJoinActivity: ActivityParticipation;
};

export const MY_PARTICIPATION: TypedDocumentNode<
  MyParticipationData,
  ParticipationVariables
> = gql`
  query MyParticipation($activityId: ID!) {
    myParticipation(activityId: $activityId) {
      id
      activityId
      status
    }
  }
`;

export const MY_HOSTED_PARTICIPATION_REQUESTS: TypedDocumentNode<
  MyHostedParticipationRequestsData,
  Record<string, never>
> = gql`
  query MyHostedParticipationRequests {
    myHostedParticipationRequests {
      activity {
        id
        title
        startsAt
        capacity
        approvedCount
        status
      }
      requests {
        id
        activityId
        userId
        status
        createdAt
        updatedAt
        user {
          id
          name
          profileImage
          bio
          location
        }
      }
    }
  }
`;

export const MY_PARTICIPATIONS: TypedDocumentNode<
  MyParticipationsData,
  Record<string, never>
> = gql`
  query MyParticipations {
    myParticipations {
      id
      activityId
      status
      createdAt
      updatedAt
      activity {
        id
        title
        coverImage
        locationName
        startsAt
        category {
          id
          name
          slug
          isActive
        }
        host {
          id
          name
        }
      }
    }
  }
`;

export type ParticipationRequestVariables = {
  participationId: string;
};

export const APPROVE_PARTICIPATION_REQUEST: TypedDocumentNode<
  ParticipationRequestReviewData,
  ParticipationRequestVariables
> = gql`
  mutation ApproveParticipationRequest($participationId: ID!) {
    approveParticipationRequest(participationId: $participationId) {
      id
      activityId
      userId
      status
      createdAt
      updatedAt
      activity {
        id
        approvedCount
      }
    }
  }
`;

export const REJECT_PARTICIPATION_REQUEST: TypedDocumentNode<
  ParticipationRequestReviewData,
  ParticipationRequestVariables
> = gql`
  mutation RejectParticipationRequest($participationId: ID!) {
    rejectParticipationRequest(participationId: $participationId) {
      id
      activityId
      userId
      status
      createdAt
      updatedAt
      activity {
        id
        approvedCount
      }
    }
  }
`;

export const REQUEST_TO_JOIN_ACTIVITY: TypedDocumentNode<
  RequestToJoinActivityData,
  ParticipationVariables
> = gql`
  mutation RequestToJoinActivity($activityId: ID!) {
    requestToJoinActivity(activityId: $activityId) {
      status
    }
  }
`;
