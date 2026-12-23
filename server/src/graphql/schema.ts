import { userTypeDefs } from "./modules/user/typeDefs.js";
import { userResolvers } from "./modules/user/resolvers.js";
import { activityTypeDefs } from './modules/activity/typeDefs.js';
import { activityResolvers } from './modules/activity/resolvers.js';
import { hostApplicationTypeDefs } from "./modules/hostApplication/typeDefs.js";
import { hostApplicationResolvers } from "./modules/hostApplication/resolvers.js";
import { notificationTypeDefs } from "./modules/notification/typeDefs.js";
import { notificationResolvers } from "./modules/notification/resolvers.js";

export const typeDefs = [
  userTypeDefs,
  activityTypeDefs,
  hostApplicationTypeDefs,
  notificationTypeDefs,
];

export const resolvers = {
  Query: {
    ...userResolvers.Query,
    ...activityResolvers.Query,
    ...hostApplicationResolvers.Query,
    ...notificationResolvers.Query,
  },
  Mutation: {
    ...userResolvers.Mutation,
    ...activityResolvers.Mutation,
    ...hostApplicationResolvers.Mutation,
    ...notificationResolvers.Mutation,
  },
  Activity: {
    ...activityResolvers.Activity,
  },
  Participation: {
    ...activityResolvers.Participation,
  },
  HostApplication: {
    ...hostApplicationResolvers.HostApplication,
  },
  HostApplicationCategory: {
    ...hostApplicationResolvers.HostApplicationCategory,
  },
  HostProfile: {
    ...hostApplicationResolvers.HostProfile,
  },
  Notification: {
    ...notificationResolvers.Notification,
  },
};
