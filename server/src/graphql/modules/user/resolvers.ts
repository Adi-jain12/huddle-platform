import { GraphQLError } from 'graphql';
import type { GraphQLContext } from "../../context.js";
import { checkEmailExists, getMyProfile, loginUser, refreshAccessToken, registerUser, revokeRefreshSession, updateMyProfile } from './service.js';
import { requireAuth, requireRole } from '../../utils.js';
import { createImageUploadSignature } from './cloudinary.js';

export const userResolvers = {
  Query: {

    checkEmail: async (
      _parent: unknown,
      args: { email: string },
      { db }: GraphQLContext,
    ) => {
      return checkEmailExists(args.email, db);
    },

    me: async (_parent: unknown, _args: unknown, context: GraphQLContext) => {
      const { id } = requireAuth(context);
      const profile = await getMyProfile(id, context.db);

      if (!profile) {
        throw new GraphQLError("User account not found.", {
          extensions: { code: "UNAUTHENTICATED" },
        });
      }

      return profile;
    },
       
   users: async (
    _parent: unknown,
    _args: unknown,
    context: GraphQLContext
  ) => {
    requireRole(context, ["ADMIN"]);

    return await context.db.orm.public.User
      .all();
  },

  },
  Mutation: {
    createImageUploadSignature: (
      _parent: unknown,
      args: { purpose: 'PROFILE_IMAGE' | 'ACTIVITY_COVER' },
      context: GraphQLContext,
    ) => {
      const user = args.purpose === 'ACTIVITY_COVER'
        ? requireRole(context, ['HOST', 'ADMIN'])
        : requireAuth(context);

      return createImageUploadSignature(user, args.purpose);
    },
    // createUser: (
    //   _parent: unknown,
    //   args: { name: string; email: string },
    //   { db }: GraphQLContext,
    // ) => db.orm.public.User.create(args),

     register: async (
      _: unknown,
      args: { input: {
        name: string;
        email: string;
        password: string;
      }},
      { db }: GraphQLContext,
    ) => {
      const user = await registerUser(args.input, db);

      return { user };
    },


     login: async (
      _: unknown,
      args: {
        input: {
          email: string;
          password: string;
        };
      },
      {db, res}: GraphQLContext
    ) => {
      const result = await loginUser(args.input, db);

      res.cookie("refreshToken", result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite:
          process.env.NODE_ENV === "production" ? "none" : "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: "/graphql",
      });

      return {
        accessToken: result.accessToken,
        user: result.user,
      };
    },

    refreshToken: async (
      _: unknown,
      __: unknown,
      {req, res, db}: GraphQLContext
    ) => {
     
      const refreshToken = req.cookies.refreshToken;

      if (!refreshToken) {
        throw new GraphQLError("Refresh token missing.", {
          extensions: {
            code: "UNAUTHENTICATED",
          },
        });
      }

      // 2. Validate and rotate refresh token
      const result = await refreshAccessToken(refreshToken, db);

      // 3. Set the new refresh token cookie
      res.cookie("refreshToken", result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite:
          process.env.NODE_ENV === "production" ? "none" : "lax",
        maxAge: Math.max(
          0,
          result.expiresAt.getTime() - Date.now()
        ),
        path: "/graphql",
      });

      // 4. Return only public information
      return {
        accessToken: result.accessToken,
        user: result.user,
      };
    },

    logout: async (
      _: unknown,
      __: unknown,
      { req, res, db }: GraphQLContext,
    ) => {
      try {
        const refreshToken = req.cookies?.refreshToken;
        if (refreshToken) {
          await revokeRefreshSession(refreshToken, db);
        }

        return { success: true };
      } finally {
        res.clearCookie("refreshToken", {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
          path: "/graphql",
        });
      }
    },

    updateMyProfile: async (
      _parent: unknown,
      args: {
        input: {
          name: string;
          bio?: string | null;
          profileImage?: string | null;
          location?: string | null;
        };
      },
      context: GraphQLContext,
    ) => {
      const { id } = requireAuth(context);
      return updateMyProfile(id, args.input, context.db);
    },

  },

  

};
