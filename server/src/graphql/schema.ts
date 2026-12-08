import { userTypeDefs } from "./modules/user/typeDefs.js";
import { userResolvers } from "./modules/user/resolvers.js";
import { activityTypeDefs } from './modules/activity/typeDefs.js';
import { activityResolvers } from './modules/activity/resolvers.js';
import { hostApplicationTypeDefs } from "./modules/hostApplication/typeDefs.js";
import { hostApplicationResolvers } from "./modules/hostApplication/resolvers.js";

export const typeDefs = [
  userTypeDefs,
  activityTypeDefs,
  hostApplicationTypeDefs,
];

export const resolvers = {
  Query: {
    ...userResolvers.Query,
    ...activityResolvers.Query,
    ...hostApplicationResolvers.Query,
  },
  Mutation: {
    ...userResolvers.Mutation,
    ...activityResolvers.Mutation,
    ...hostApplicationResolvers.Mutation,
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
};
