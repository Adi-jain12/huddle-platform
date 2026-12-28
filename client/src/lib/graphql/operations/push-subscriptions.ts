import { gql, type TypedDocumentNode } from "@apollo/client";

export type SavePushSubscriptionVariables = {
  input: {
    endpoint: string;
    p256dh: string;
    auth: string;
    expirationTime?: string | null;
    userAgent?: string | null;
  };
};

export type SavePushSubscriptionData = { savePushSubscription: boolean };
export type RemovePushSubscriptionVariables = { endpoint: string };
export type RemovePushSubscriptionData = { removePushSubscription: boolean };

export const SAVE_PUSH_SUBSCRIPTION: TypedDocumentNode<
  SavePushSubscriptionData,
  SavePushSubscriptionVariables
> = gql`
  mutation SavePushSubscription($input: PushSubscriptionInput!) {
    savePushSubscription(input: $input)
  }
`;

export const REMOVE_PUSH_SUBSCRIPTION: TypedDocumentNode<
  RemovePushSubscriptionData,
  RemovePushSubscriptionVariables
> = gql`
  mutation RemovePushSubscription($endpoint: String!) {
    removePushSubscription(endpoint: $endpoint)
  }
`;
