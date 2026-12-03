import {
  REFRESH_TOKEN,
  type AuthUser,
  type RefreshData,
} from "@/lib/graphql/operations/auth";
import { tokenManager } from "@/lib/apollo/token-manager";

type GraphQLResponse = {
  data?: RefreshData;
  errors?: Array<{
    message: string;
    extensions?: Record<string, unknown>;
  }>;
};

export type RefreshedSession = {
  accessToken: string;
  user: AuthUser;
};

let refreshPromise: Promise<RefreshedSession | null> | null = null;
let onRefreshedSession: ((session: RefreshedSession) => void) | null = null;
let onRefreshUnauthenticated: (() => void) | null = null;

export function subscribeToRefreshSession(
  onRefreshed: (session: RefreshedSession) => void,
  onUnauthenticated: () => void,
) {
  onRefreshedSession = onRefreshed;
  onRefreshUnauthenticated = onUnauthenticated;

  return () => {
    onRefreshedSession = null;
    onRefreshUnauthenticated = null;
  };
}

function getGraphQLEndpoint() {
  const endpoint = process.env.NEXT_PUBLIC_GRAPHQL_URL;
  if (!endpoint) {
    throw new Error("NEXT_PUBLIC_GRAPHQL_URL is not configured.");
  }
  return endpoint;
}

export function refreshSession(): Promise<RefreshedSession | null> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = fetch(getGraphQLEndpoint(), {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      operationName: "RefreshToken",
      query: REFRESH_TOKEN.loc?.source.body,
    }),
  })
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(`Refresh request failed with status ${response.status}.`);
      }

      const payload = (await response.json()) as GraphQLResponse;
      const refreshError = payload.errors?.[0];
      if (refreshError) {
        if (refreshError.extensions?.code === "UNAUTHENTICATED") {
          tokenManager.clearAccessToken();
          onRefreshUnauthenticated?.();
          return null;
        }
        throw new Error(refreshError.message);
      }

      if (!payload.data?.refreshToken) {
        throw new Error("The server returned no refreshed session.");
      }

      tokenManager.setAccessToken(payload.data.refreshToken.accessToken);
      onRefreshedSession?.(payload.data.refreshToken);
      return payload.data.refreshToken;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}
