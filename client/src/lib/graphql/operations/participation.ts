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
  myParticipation: ActivityParticipation | null;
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
      status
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
