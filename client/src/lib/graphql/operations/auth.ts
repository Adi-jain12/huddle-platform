import { gql, type TypedDocumentNode } from "@apollo/client";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: "USER" | "HOST" | "ADMIN";
  profileImage: string | null;
};

export type MyProfile = AuthUser & {
  profileImage: string | null;
  bio: string | null;
  location: string | null;
};

export type MyProfileData = {
  me: MyProfile;
};

export type UpdateMyProfileInput = {
  name: string;
  bio: string | null;
  profileImage: string | null;
  location: string | null;
};

export type UpdateMyProfileData = {
  updateMyProfile: MyProfile;
};

export type UpdateMyProfileVariables = {
  input: UpdateMyProfileInput;
};

export type EmailCheckData = {
  checkEmail: {
    exists: boolean;
  };
};

export type EmailCheckVariables = {
  email: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
};

export type LoginData = {
  login: {
    accessToken: string;
    user: AuthUser;
  };
};

export type LoginVariables = {
  input: LoginInput;
};

export type RegisterData = {
  register: {
    user: AuthUser;
  };
};

export type RegisterVariables = {
  input: RegisterInput;
};

export type RefreshData = {
  refreshToken: {
    accessToken: string;
    user: AuthUser;
  };
};

export type LogoutData = {
  logout: {
    success: boolean;
  };
};

export const ME: TypedDocumentNode<
  MyProfileData,
  Record<string, never>
> = gql`
  query Me {
    me {
      id
      name
      email
      role
      profileImage
      bio
      location
    }
  }
`;

export const UPDATE_MY_PROFILE: TypedDocumentNode<
  UpdateMyProfileData,
  UpdateMyProfileVariables
> = gql`
  mutation UpdateMyProfile($input: UpdateMyProfileInput!) {
    updateMyProfile(input: $input) {
      id
      name
      email
      role
      profileImage
      bio
      location
    }
  }
`;

export const CHECK_EMAIL: TypedDocumentNode<
  EmailCheckData,
  EmailCheckVariables
> = gql`
  query CheckEmail($email: String!) {
    checkEmail(email: $email) {
      exists
    }
  }
`;

export const LOGIN: TypedDocumentNode<LoginData, LoginVariables> = gql`
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      accessToken
      user {
        id
        name
        email
        role
        profileImage
      }
    }
  }
`;

export const REGISTER: TypedDocumentNode<RegisterData, RegisterVariables> = gql`
  mutation Register($input: RegisterInput!) {
    register(input: $input) {
      user {
        id
        name
        email
        role
        profileImage
      }
    }
  }
`;

export const REFRESH_TOKEN: TypedDocumentNode<
  RefreshData,
  Record<string, never>
> = gql`
  mutation RefreshToken {
    refreshToken {
      accessToken
      user {
        id
        name
        email
        role
        profileImage
      }
    }
  }
`;

export const LOGOUT: TypedDocumentNode<
  LogoutData,
  Record<string, never>
> = gql`
  mutation Logout {
    logout {
      success
    }
  }
`;

export type ImageUploadPurpose = "PROFILE_IMAGE" | "ACTIVITY_COVER";
export type CloudinaryUploadSignature = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  publicId: string;
  signature: string;
  resourceType: string;
};
export type CreateImageUploadSignatureData = {
  createImageUploadSignature: CloudinaryUploadSignature;
};
export type CreateImageUploadSignatureVariables = {
  purpose: ImageUploadPurpose;
};
export const CREATE_IMAGE_UPLOAD_SIGNATURE: TypedDocumentNode<
  CreateImageUploadSignatureData,
  CreateImageUploadSignatureVariables
> = gql`
  mutation CreateImageUploadSignature($purpose: ImageUploadPurpose!) {
    createImageUploadSignature(purpose: $purpose) {
      cloudName
      apiKey
      timestamp
      publicId
      signature
      resourceType
    }
  }
`;
