import { CombinedGraphQLErrors } from "@apollo/client/errors";

const NETWORK_ERROR_MESSAGE =
  "We couldn't reach Huddle. Check your connection and try again.";

export function isUnauthenticatedError(error: unknown): boolean {
  return (
    CombinedGraphQLErrors.is(error) &&
    error.errors.some(
      (graphQLError) => graphQLError.extensions?.code === "UNAUTHENTICATED",
    )
  );
}

export function getNetworkErrorMessage(
  error: unknown,
  fallback: string,
): string {
  return error instanceof Error && error.message === "Failed to fetch"
    ? NETWORK_ERROR_MESSAGE
    : fallback;
}

export function getRequestErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (CombinedGraphQLErrors.is(error)) {
    return error.errors[0]?.message ?? fallback;
  }

  return getNetworkErrorMessage(
    error,
    error instanceof Error ? error.message : fallback,
  );
}
