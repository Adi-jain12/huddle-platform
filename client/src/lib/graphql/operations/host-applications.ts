import { gql, type TypedDocumentNode } from "@apollo/client";

export type HostApplicationStatus = "PENDING" | "APPROVED" | "REJECTED";

export type HostApplicationCategory = {
  id: string;
  categoryId: string;
  category: {
    id: string;
    name: string;
    slug: string;
  };
};

export type HostApplication = {
  id: string;
  motivation: string;
  hasOrganizedBefore: boolean | null;
  status: HostApplicationStatus;
  categories: HostApplicationCategory[];
  reviewedAt: string | null;
  rejectionReason: string | null;
  createdAt: string;
  updatedAt: string;
};

export type MyLatestHostApplicationData = {
  myLatestHostApplication: HostApplication | null;
};

export type MyHostApplicationHistoryData = {
  myHostApplicationHistory: HostApplication[];
};

export type HostProfileStatus = "ACTIVE" | "SUSPENDED" | "REVOKED";

export type HostProfile = {
  userId: string;
  status: HostProfileStatus;
  createdAt: string;
  updatedAt: string;
};

export type MyHostProfileData = {
  myHostProfile: HostProfile | null;
};

export type SubmitHostApplicationInput = {
  motivation: string;
  hasOrganizedBefore: boolean;
  categoryIds: string[];
};

export type SubmitHostApplicationVariables = {
  input: SubmitHostApplicationInput;
};

export type SubmitHostApplicationData = {
  submitHostApplication: HostApplication;
};

export const MY_LATEST_HOST_APPLICATION: TypedDocumentNode<
  MyLatestHostApplicationData,
  Record<string, never>
> = gql`
  query MyLatestHostApplication {
    myLatestHostApplication {
      id
      motivation
      hasOrganizedBefore
      status
      categories {
        id
        categoryId
        category {
          id
          name
          slug
        }
      }
      reviewedAt
      rejectionReason
      createdAt
      updatedAt
    }
  }
`;

export const MY_HOST_APPLICATION_HISTORY: TypedDocumentNode<
  MyHostApplicationHistoryData,
  Record<string, never>
> = gql`
  query MyHostApplicationHistory {
    myHostApplicationHistory {
      id
      motivation
      hasOrganizedBefore
      status
      categories {
        id
        categoryId
        category {
          id
          name
          slug
        }
      }
      reviewedAt
      rejectionReason
      createdAt
      updatedAt
    }
  }
`;

export const MY_HOST_PROFILE: TypedDocumentNode<
  MyHostProfileData,
  Record<string, never>
> = gql`
  query MyHostProfile {
    myHostProfile {
      userId
      status
      createdAt
      updatedAt
    }
  }
`;

export const SUBMIT_HOST_APPLICATION: TypedDocumentNode<
  SubmitHostApplicationData,
  SubmitHostApplicationVariables
> = gql`
  mutation SubmitHostApplication($input: SubmitHostApplicationInput!) {
    submitHostApplication(input: $input) {
      id
      motivation
      hasOrganizedBefore
      status
      categories {
        id
        categoryId
        category {
          id
          name
          slug
        }
      }
      reviewedAt
      rejectionReason
      createdAt
      updatedAt
    }
  }
`;
