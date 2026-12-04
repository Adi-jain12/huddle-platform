import { gql, type TypedDocumentNode } from "@apollo/client";

export type ParticipationStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "WITHDRAWN"
  | "CANCELLED";

export type ActivityParticipation = {
  status: ParticipationStatus;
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
