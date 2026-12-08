import { GraphQLError } from "graphql";
import type { GraphQLContext } from "../../context.js";
import { requireAuth, requireRole } from "../../utils.js";
import { getMyProfile } from "../user/service.js";
import {
  approveHostApplication,
  getHostApplicationById,
  getHostApplicationHistory,
  getLatestHostApplication,
  getMyHostProfile,
  getPendingHostApplications,
  rejectHostApplication,
  revokeHostAccess,
  submitHostApplication,
  suspendHost,
} from "./service.js";
import {
  rejectHostApplicationSchema,
  submitHostApplicationSchema,
  validateHostApplicationInput,
} from "./validation.js";

export const hostApplicationResolvers = {
  Query: {
    myLatestHostApplication: (
      _parent: unknown,
      _args: unknown,
      context: GraphQLContext,
    ) => {
      const user = requireAuth(context);
      return getLatestHostApplication(user.id, context.db);
    },

    myHostProfile: (
      _parent: unknown,
      _args: unknown,
      context: GraphQLContext,
    ) => {
      const user = requireRole(context, ["HOST"]);
      return getMyHostProfile(user.id, context.db);
    },

    myHostApplicationHistory: (
      _parent: unknown,
      _args: unknown,
      context: GraphQLContext,
    ) => {
      const user = requireAuth(context);
      return getHostApplicationHistory(user.id, context.db);
    },

    pendingHostApplications: (
      _parent: unknown,
      _args: unknown,
      context: GraphQLContext,
    ) => {
      requireRole(context, ["ADMIN"]);
      return getPendingHostApplications(context.db);
    },

    hostApplication: (
      _parent: unknown,
      args: { id: string },
      context: GraphQLContext,
    ) => {
      requireRole(context, ["ADMIN"]);
      return getHostApplicationById(args.id, context.db);
    },
  },

  Mutation: {
    submitHostApplication: (
      _parent: unknown,
      args: { input: unknown },
      context: GraphQLContext,
    ) => {
      const user = requireRole(context, ["USER"]);
      const input = validateHostApplicationInput(
        submitHostApplicationSchema,
        args.input,
      );
      return submitHostApplication(user.id, input, context.db);
    },

    approveHostApplication: (
      _parent: unknown,
      args: { id: string },
      context: GraphQLContext,
    ) => {
      const admin = requireRole(context, ["ADMIN"]);
      return approveHostApplication(args.id, admin.id, context.db);
    },

    rejectHostApplication: (
      _parent: unknown,
      args: { id: string; rejectionReason: string },
      context: GraphQLContext,
    ) => {
      const admin = requireRole(context, ["ADMIN"]);
      const input = validateHostApplicationInput(
        rejectHostApplicationSchema,
        { rejectionReason: args.rejectionReason },
      );
      return rejectHostApplication(args.id, admin.id, input, context.db);
    },

    suspendHost: (
      _parent: unknown,
      args: { hostUserId: string },
      context: GraphQLContext,
    ) => {
      requireRole(context, ["ADMIN"]);
      return suspendHost(args.hostUserId, context.db);
    },

    revokeHostAccess: (
      _parent: unknown,
      args: { hostUserId: string },
      context: GraphQLContext,
    ) => {
      requireRole(context, ["ADMIN"]);
      return revokeHostAccess(args.hostUserId, context.db);
    },
  },

  HostApplication: {
    applicant: async (
      parent: { userId: string },
      _args: unknown,
      context: GraphQLContext,
    ) => {
      const applicant = await getMyProfile(parent.userId, context.db);
      if (!applicant) {
        throw new GraphQLError("Applicant account not found.", {
          extensions: { code: "NOT_FOUND" },
        });
      }
      return applicant;
    },

    categories: (
      parent: { id: string; categories?: unknown },
      _args: unknown,
      context: GraphQLContext,
    ) => {
      if (parent.categories) {
        return parent.categories;
      }
      return context.db.orm.public.HostApplicationCategory
        .where({ hostApplicationId: parent.id })
        .include("category")
        .all();
    },

    reviewedBy: async (
      parent: { reviewedById: string | null },
      _args: unknown,
      context: GraphQLContext,
    ) => {
      if (!parent.reviewedById) {
        return null;
      }
      return getMyProfile(parent.reviewedById, context.db);
    },

    reviewedAt: (parent: { reviewedAt: Date | null }) =>
      parent.reviewedAt?.toISOString() ?? null,

    createdAt: (parent: { createdAt: Date }) =>
      parent.createdAt.toISOString(),

    updatedAt: (parent: { updatedAt: Date }) =>
      parent.updatedAt.toISOString(),
  },

  HostApplicationCategory: {
    category: (
      parent: { categoryId: string; category?: unknown },
      _args: unknown,
      context: GraphQLContext,
    ) => {
      if (parent.category) {
        return parent.category;
      }
      return context.db.orm.public.ActivityCategory
        .whereUnique({ id: parent.categoryId })
        .first();
    },
  },

  HostProfile: {
    createdAt: (parent: { createdAt: Date }) =>
      parent.createdAt.toISOString(),

    updatedAt: (parent: { updatedAt: Date }) =>
      parent.updatedAt.toISOString(),
  },
};
