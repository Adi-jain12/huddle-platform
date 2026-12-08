
import { GraphQLError } from "graphql";
import type {
  AuthenticatedUser,
  GraphQLContext,
} from "./context.js";

type UserRole = AuthenticatedUser["role"];

// Checks whether the user is logged in
export const requireAuth = (
  context: GraphQLContext
): AuthenticatedUser => {
  if (!context.user) {
    throw new GraphQLError("Authentication required.", {
      extensions: { code: "UNAUTHENTICATED" },
    });
  }

  return context.user;
};

// Checks whether the user has one of the required roles
export const requireRole = (
  context: GraphQLContext,
  allowedRoles: UserRole[]
): AuthenticatedUser => {
  const user = requireAuth(context);

  if (!allowedRoles.includes(user.role)) {
    throw new GraphQLError("You are not authorized to perform this action.", {
      extensions: { code: "FORBIDDEN" },
    });
  }

  return user;
};

export const requireHostAccess = async (
  user: Pick<AuthenticatedUser, "id" | "role">,
  db: GraphQLContext["db"],
): Promise<void> => {
  if (user.role === "ADMIN") {
    return;
  }

  if (user.role !== "HOST") {
    throw new GraphQLError("Host access is required.", {
      extensions: { code: "FORBIDDEN" },
    });
  }

  const hostProfile = await db.orm.public.HostProfile
    .where({ userId: user.id })
    .forUpdate()
    .first();

  if (hostProfile?.status !== "ACTIVE") {
    throw new GraphQLError("Host access is not active.", {
      extensions: { code: "FORBIDDEN" },
    });
  }
};
