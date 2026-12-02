import { gql, type TypedDocumentNode } from "@apollo/client";

export type ActivityCategory = {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
};

export type ActivityHost = {
  id: string;
  name: string;
  email: string;
};

export type GraphQLActivity = {
  id: string;
  title: string;
  description: string;
  coverImage: string | null;
  locationName: string;
  address: string | null;
  startsAt: string;
  endsAt: string | null;
  capacity: number;
  approvedCount: number;
  status: "DRAFT" | "PUBLISHED" | "CANCELLED" | "COMPLETED";
  category: ActivityCategory;
  host: ActivityHost;
  createdAt: string;
  updatedAt: string;
};

export type ActivitiesVariables = {
  input?: {
    categoryId?: string;
    limit?: number;
    offset?: number;
  };
};

export type ActivitiesData = {
  activities: GraphQLActivity[];
};

export const ACTIVITIES: TypedDocumentNode<
  ActivitiesData,
  ActivitiesVariables
> = gql`
  query Activities($input: GetActivitiesInput) {
    activities(input: $input) {
      id
      title
      description
      coverImage
      locationName
      address
      startsAt
      endsAt
      capacity
      status
      category {
        id
        name
        slug
        isActive
      }
      host {
        id
        name
        email
      }
      createdAt
      updatedAt
    }
  }
`;
