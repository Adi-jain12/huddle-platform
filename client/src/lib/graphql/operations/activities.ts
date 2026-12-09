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
  email?: string;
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

export type ActivitiesInput = {
  categoryId?: string;
  categorySlugs?: string[];
  location?: string;
  date?: "today" | "weekend";
  startDate?: string;
  endDate?: string;
  groupSize?: "small" | "medium" | "large";
  available?: boolean;
  sort?: "best-match" | "newest" | "upcoming" | "popular";
  limit?: number;
  offset?: number;
};

export type ActivitiesVariables = {
  input?: ActivitiesInput;
};

export type ActivitiesData = {
  activities: GraphQLActivity[];
};

export type MyHostedActivitiesData = {
  myHostedActivities: GraphQLActivity[];
};

export type MyHostedActivitiesVariables = {
  input?: {
    limit?: number;
    offset?: number;
  };
};

export type ActivityCategoriesData = {
  activityCategories: ActivityCategory[];
};

export type CreateActivityInput = {
  title: string;
  description: string;
  coverImage: string | null;
  categoryId: string;
  locationName: string;
  address: string | null;
  startsAt: string;
  endsAt: string | null;
  capacity: number;
};

export type CreateActivityVariables = {
  input: CreateActivityInput;
};

export type CreateActivityData = {
  createActivity: GraphQLActivity;
};

export type UpdateActivityInput = Partial<CreateActivityInput>;

export type UpdateActivityVariables = {
  id: string;
  input: UpdateActivityInput;
};

export type UpdateActivityData = {
  updateActivity: GraphQLActivity;
};

export type PublishActivityVariables = {
  id: string;
};

export type PublishActivityData = {
  publishActivity: GraphQLActivity;
};

export type CancelActivityVariables = {
  id: string;
};

export type CancelActivityData = {
  cancelActivity: GraphQLActivity;
};

export type ActivityDetails = Pick<
  GraphQLActivity,
  | "id"
  | "title"
  | "description"
  | "coverImage"
  | "locationName"
  | "address"
  | "startsAt"
  | "endsAt"
  | "capacity"
  | "approvedCount"
  | "status"
  | "category"
  | "host"
>;

export type ActivityByIdVariables = {
  id: string;
};

export type ActivityByIdData = {
  activity: ActivityDetails | null;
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
      approvedCount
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
      }
      createdAt
      updatedAt
    }
  }
`;


export const MY_HOSTED_ACTIVITIES: TypedDocumentNode<
  MyHostedActivitiesData,
  MyHostedActivitiesVariables
> = gql`
  query MyHostedActivities($input: GetMyHostedActivitiesInput) {
    myHostedActivities(input: $input) {
      id
      title
      coverImage
      locationName
      startsAt
      endsAt
      capacity
      approvedCount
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
      }
      createdAt
      updatedAt
    }
  }
`;

export const ACTIVITY_BY_ID: TypedDocumentNode<
  ActivityByIdData,
  ActivityByIdVariables
> = gql`
  query ActivityById($id: ID!) {
    activity(id: $id) {
      id
      title
      description
      coverImage
      locationName
      address
      startsAt
      endsAt
      capacity
      approvedCount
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
      }
    }
  }
`;


export const ACTIVITY_CATEGORIES: TypedDocumentNode<
  ActivityCategoriesData
> = gql`
  query ActivityCategories {
    activityCategories {
      id
      name
      slug
      isActive
    }
  }
`;

export const CREATE_ACTIVITY: TypedDocumentNode<
  CreateActivityData,
  CreateActivityVariables
> = gql`
  mutation CreateActivity($input: CreateActivityInput!) {
    createActivity(input: $input) {
      id
      title
      description
      coverImage
      locationName
      address
      startsAt
      endsAt
      capacity
      approvedCount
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
      }
      createdAt
      updatedAt
    }
  }
`;

export const UPDATE_ACTIVITY: TypedDocumentNode<
  UpdateActivityData,
  UpdateActivityVariables
> = gql`
  mutation UpdateActivity($id: ID!, $input: UpdateActivityInput!) {
    updateActivity(id: $id, input: $input) {
      id
      title
      description
      coverImage
      locationName
      address
      startsAt
      endsAt
      capacity
      approvedCount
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
      }
      createdAt
      updatedAt
    }
  }
`;

export const PUBLISH_ACTIVITY: TypedDocumentNode<
  PublishActivityData,
  PublishActivityVariables
> = gql`
  mutation PublishActivity($id: ID!) {
    publishActivity(id: $id) {
      id
      title
      description
      coverImage
      locationName
      address
      startsAt
      endsAt
      capacity
      approvedCount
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
      }
      createdAt
      updatedAt
    }
  }
`;

export const CANCEL_ACTIVITY: TypedDocumentNode<
  CancelActivityData,
  CancelActivityVariables
> = gql`
  mutation CancelActivity($id: ID!) {
    cancelActivity(id: $id) {
      id
      title
      description
      coverImage
      locationName
      address
      startsAt
      endsAt
      capacity
      approvedCount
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
      }
      createdAt
      updatedAt
    }
  }
`;