import { CombinedGraphQLErrors } from "@apollo/client/errors";
import { ErrorLink } from "@apollo/client/link/error";
import { from, switchMap, throwError } from "rxjs";
import { refreshSession } from "@/lib/apollo/refresh-session";

function isUnauthenticated(error: unknown) {
  return (
    CombinedGraphQLErrors.is(error) &&
    error.errors.some(
      (graphQLError) => graphQLError.extensions?.code === "UNAUTHENTICATED",
    )
  );
}

const AUTH_OPERATION_NAMES = new Set([
  "CheckEmail",
  "Login",
  "Register",
  "RefreshToken",
  "Logout",
]);

export function createErrorLink() {
  return new ErrorLink(({ error, operation, forward }) => {
    const operationName = operation.operationName ?? "";

    if (
      AUTH_OPERATION_NAMES.has(operationName) ||
      operation.getContext().retryAfterRefresh ||
      !isUnauthenticated(error)
    ) {
      return;
    }

    return from(refreshSession()).pipe(
      switchMap((session) => {
        if (!session) {
          return throwError(() => error);
        }

        operation.setContext(({ headers = {}, ...context }) => ({
          ...context,
          retryAfterRefresh: true,
          headers: {
            ...headers,
            authorization: `Bearer ${session.accessToken}`,
          },
        }));
        return forward(operation);
      }),
    );
  });
}
