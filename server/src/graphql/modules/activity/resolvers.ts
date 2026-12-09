import { GraphQLError } from 'graphql';
import type { GraphQLContext } from "../../context.js";

import { requireAuth, requireRole } from '../../utils.js';
import { createActivitySchema, getActivitiesSchema, getMyHostedActivitiesSchema, myParticipationSchema, requestToJoinActivitySchema, reviewParticipationRequestSchema, updateActivitySchema, validateInput } from './validation.js';
import { approveParticipationRequest, cancelActivity, createActivity, getActivities, getActivityById, getActivityCategories, getMyHostedActivities, getMyHostedParticipationRequests, getMyParticipation, getMyParticipations, publishActivity, rejectParticipationRequest, requestToJoinActivity, updateActivity } from './service.js';

export const activityResolvers = {
  Query: {

     activityCategories: async (
      _parent: unknown,
      _args: unknown,
      context: GraphQLContext
    ) => {
      return getActivityCategories(context.db);
    },

    activity: async (
      _parent: unknown,
      args: { id: string },
      context: GraphQLContext
    ) => {
      return getActivityById(
        args.id,
        context.user,
        context.db
      );
    },


    activities: async (
      _parent: unknown,
      args: { input?: unknown },
      context: GraphQLContext
    ) => {
      const input = validateInput(
        getActivitiesSchema,
        args.input ?? {}
      );

      return getActivities(input, context.db);
    },

    myHostedActivities: async (
      _parent: unknown,
      args: { input?: unknown },
      context: GraphQLContext
    ) => {
      const user = requireRole(context, ["HOST"]);

      const input = validateInput(
        getMyHostedActivitiesSchema,
        args.input ?? {}
      );

      return getMyHostedActivities(
        user.id,
        input,
        context.db
      );
    },

    myHostedParticipationRequests: async (
      _parent: unknown,
      _args: unknown,
      context: GraphQLContext
    ) => {
      const user = requireRole(context, ["HOST"]);

      return getMyHostedParticipationRequests(user.id, context.db);
    },

    myParticipation: async (
      _parent: unknown,
      args: { activityId: string },
      context: GraphQLContext
    ) => {
      const user = requireAuth(context);

      const input = validateInput(
        myParticipationSchema,
        args
      );

      return getMyParticipation(
        input.activityId,
        user.id,
        context.db
      );
    },

    myParticipations: async (
      _parent: unknown,
      _args: unknown,
      context: GraphQLContext
    ) => {
      const user = requireAuth(context);
      return getMyParticipations(user.id, context.db);
    },
  

  },
  Mutation: {

    createActivity: async (
        _parent : unknown,
        args : any,
        context: GraphQLContext
        ) => {
        const user = requireRole(context, ["HOST"]);

        const input = validateInput(
            createActivitySchema,
            args.input
        );

        return createActivity(input, user, context.db);
        },


      updateActivity: async (
        _parent: unknown,
        args: {
          id: string;
          input: unknown;
        },
        context: GraphQLContext
      ) => {
        const user = requireRole(context, ["HOST", "ADMIN"]);

        const input = validateInput(
          updateActivitySchema,
          args.input
        );

        return updateActivity(
          args.id,
          input,
          user,
          context.db
        );
      },

      publishActivity: async (
      _parent: unknown,
      args: { id: string },
      context: GraphQLContext
    ) => {
      const user = requireRole(context, ["HOST", "ADMIN"]);

      return publishActivity(
        args.id,
        user,
        context.db
      );
    },

    cancelActivity: async (
      _parent: unknown,
      args: { id: string },
      context: GraphQLContext
    ) => {
      const user = requireRole(context, ["HOST", "ADMIN"]);

      return cancelActivity(
        args.id,
        user,
        context.db
      );
    },

    requestToJoinActivity: async (
      _parent: unknown,
      args: { activityId: string },
      context: GraphQLContext
    ) => {
      const user = requireAuth(context);

      const input = validateInput(
        requestToJoinActivitySchema,
        args
      );

      return requestToJoinActivity(
        input.activityId,
        user.id,
        context.db
      );
},

    approveParticipationRequest: async (
      _parent: unknown,
      args: { participationId: string },
      context: GraphQLContext
    ) => {
      const user = requireRole(context, ["HOST"]);
      const input = validateInput(reviewParticipationRequestSchema, args);

      return approveParticipationRequest(
        input.participationId,
        user,
        context.db,
      );
    },

    rejectParticipationRequest: async (
      _parent: unknown,
      args: { participationId: string },
      context: GraphQLContext
    ) => {
      const user = requireRole(context, ["HOST"]);
      const input = validateInput(reviewParticipationRequestSchema, args);

      return rejectParticipationRequest(
        input.participationId,
        user,
        context.db,
      );
    },
    
  },

   Activity: {

     startsAt: (parent: { startsAt: Date }) => parent.startsAt.toISOString(),

     endsAt: (parent: { endsAt: Date | null }) =>
       parent.endsAt?.toISOString() ?? null,

     createdAt: (parent: { createdAt: Date }) => parent.createdAt.toISOString(),

     updatedAt: (parent: { updatedAt: Date }) => parent.updatedAt.toISOString(),

    approvedCount: async (
    parent: { id: string; approvedCount?: number },
    _args: unknown,
    context: GraphQLContext
  ) => {
    if (parent.approvedCount !== undefined) {
      return parent.approvedCount;
    }

    const { approvedCount } = await context.db.orm.public.Participation
      .where({
        activityId: parent.id,
        status: "APPROVED",
      })
      .aggregate((aggregate) => ({
        approvedCount: aggregate.count(),
      }));

    return approvedCount;
  },

    host: async (
      parent: { hostId: string; host?: unknown },
      _args: unknown,
      context: GraphQLContext,
    ) => {
      if (parent.host) {
        return parent.host;
      }

      return context.db.orm.public.User
        .whereUnique({ id: parent.hostId })
        .first();
    },

    category: async (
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

  Participation: {
    createdAt: (parent: { createdAt: Date }) => parent.createdAt.toISOString(),
    updatedAt: (parent: { updatedAt: Date }) => parent.updatedAt.toISOString(),
    activity: async (
      parent: { activityId: string; activity?: unknown },
      _args: unknown,
      context: GraphQLContext,
    ) =>
      parent.activity ??
      context.db.orm.public.Activity
        .whereUnique({ id: parent.activityId })
        .first(),
    user: async (
      parent: { userId: string; user?: unknown },
      _args: unknown,
      context: GraphQLContext,
    ) =>
      parent.user ??
      context.db.orm.public.User
        .whereUnique({ id: parent.userId })
        .first(),
  },

};
