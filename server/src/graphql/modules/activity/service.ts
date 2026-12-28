import { GraphQLError } from "graphql";
import { createActivitySchema } from "./validation.js";
import type { getActivitiesSchema, getMyHostedActivitiesSchema, updateActivitySchema } from "./validation.js";
import type { z } from "zod";
import { requireHostAccess } from "../../utils.js";
import { createNotification } from "../notification/service.js";
import { emitNotification } from "../../../socket/index.js";
import { sendPushNotification } from "../notification/push-service.js";

interface RequestingUser {
  id: string;
  role: "USER" | "HOST" | "ADMIN";
}

async function withActiveHostAccess<T>(
  user: RequestingUser,
  db: any,
  operation: (transaction: any) => Promise<T>,
): Promise<T> {
  return db.transaction(async (transaction: any) => {
    await requireHostAccess(user, transaction);
    return operation(transaction);
  });
}

export async function createActivity(
  input: z.infer<typeof createActivitySchema>,
  user: RequestingUser,
  db: any,
) {
  return withActiveHostAccess(user, db, async (transaction) => {
    // 1. Check whether the category exists
    const category = await transaction.orm.public.ActivityCategory.whereUnique({
      id: input.categoryId,
    }).first();

    if (!category) {
      throw new GraphQLError("Activity category not found.", {
        extensions: { code: "BAD_USER_INPUT" },
      });
    }

    // 2. Check whether the category is active
    if (!category.isActive) {
      throw new GraphQLError(
        "This activity category is currently unavailable.",
        {
          extensions: { code: "BAD_USER_INPUT" },
        },
      );
    }

    // 3. Create the activity
    const activity = await transaction.orm.public.Activity.create({
      title: input.title,
      description: input.description,
      coverImage: input.coverImage ?? null,

      hostId: user.id,
      categoryId: input.categoryId,

      locationName: input.locationName,
      address: input.address ?? null,

      startsAt: new Date(input.startsAt),
      endsAt: input.endsAt ? new Date(input.endsAt) : null,

      capacity: input.capacity,
    });

    return activity;
  });
}


export async function getActivityCategories(
  db: any
) {
  return await db.orm.public.ActivityCategory
    .where({ isActive: true })
    .orderBy((category : { name: any }) => category.name.asc())
    .all();
}


export async function getActivityById(
  id: string,
  user: RequestingUser | null,
  db: any
) {

  const activity = await db.orm.public.Activity
    .whereUnique({ id })
    .first();

  // Activity doesn't exist
  if (!activity) {
    return null;
  }

  // Published activities are publicly accessible
  if (activity.status === "PUBLISHED") {
    return activity;
  }

  // Admin can access all activities
  if (user?.role === "ADMIN") {
    return activity;
  }

  // Host can access their own activities
  if (user?.id === activity.hostId) {
    return activity;
  }

  return null;
}



export async function getActivities(
  input: z.infer<typeof getActivitiesSchema>,
  db: any
) {
  const limit = input.limit ?? 20;
  const offset = input.offset ?? 0;
  const now = new Date();
  const sort = input.sort ?? "best-match";

  let query = db.orm.public.Activity
    .where({ status: "PUBLISHED" })
    .where((activity : { startsAt: any }) => activity.startsAt.gte(now));

  if (input.categoryId) {
    query = query.where({ categoryId: input.categoryId });
  }

  if (input.categorySlugs?.length) {
    const categories = await db.orm.public.ActivityCategory
      .where((category: any) => category.slug.in(input.categorySlugs))
      .select("id", "slug")
      .all();
    if (categories.length !== input.categorySlugs.length) {
      throw new GraphQLError("One or more activity categories were not found.", {
        extensions: { code: "BAD_USER_INPUT" },
      });
    }

    const categoryIds = categories.map(
      (category: { id: string }) => category.id,
    );
    query = query.where((activity: any) =>
      activity.categoryId.in(categoryIds),
    );
  }

  if (input.location) {
    const locationPattern = `%${input.location.replace(/[\\%_]/g, "\\$&")}%`;
    query = query.where((activity: any) =>
      activity.locationName.ilike(locationPattern),
    );
  }

  if (input.date) {
    const start = getIndiaDayStart(input.date);
    const endExclusive = getIndiaDayStart(addCalendarDays(input.date, 1));
    query = query
      .where((activity: any) => activity.startsAt.gte(start))
      .where((activity: any) => activity.startsAt.lt(endExclusive));
  }

  if (input.groupSize === "small") {
    query = query.where((activity: any) => activity.capacity.lte(8));
  } else if (input.groupSize === "medium") {
    query = query
      .where((activity: any) => activity.capacity.gte(9))
      .where((activity: any) => activity.capacity.lte(16));
  } else if (input.groupSize === "large") {
    query = query.where((activity: any) => activity.capacity.gt(16));
  }

  if (input.available) {
    query = query.where((activity: any, { fns }: any) =>
      fns.gt(
        activity.capacity,
        activity.participations.count((participation: any) =>
          participation.status.eq("APPROVED"),
        ),
      ),
    );
  }

  if (sort === "newest") {
    query = query.orderBy([
      (activity: any) => activity.createdAt.desc(),
      (activity: any) => activity.id.desc(),
    ]);
  } else if (sort === "popular") {
    query = query.orderBy([
      (activity: any) =>
        activity.participations
          .count((participation: any) =>
            participation.status.eq("APPROVED"),
          )
          .desc(),
      (activity: any) => activity.id.asc(),
    ]);
  } else {
    query = query.orderBy([
      (activity: any) => activity.startsAt.asc(),
      (activity: any) => activity.id.asc(),
    ]);
  }

  const activities = await query
    .include("host")
    .include("category")
    .include("participations", (participations: any) =>
      participations
        .where({ status: "APPROVED" })
        .count(),
    )
    .limit(limit)
    .offset(offset)
    .all();

  return activities.map((activity: any) => ({
    ...activity,
    approvedCount: activity.participations,
  }));
}

function getIndiaDayStart(dateKey: string) {
  return new Date(`${dateKey}T00:00:00.000+05:30`);
}

function addCalendarDays(dateKey: string, days: number) {
  const date = new Date(`${dateKey}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export async function getMyHostedActivities(
  userId: string,
  input: z.infer<typeof getMyHostedActivitiesSchema>,
  db: any
) {
  const limit = input.limit ?? 20;
  const offset = input.offset ?? 0;

  return withActiveHostAccess(
    { id: userId, role: "HOST" },
    db,
    async (transaction) =>
      transaction.orm.public.Activity
        .where({ hostId: userId })
        .orderBy([
          (activity: { createdAt: any }) => activity.createdAt.desc(),
          (activity: { id: any }) => activity.id.desc(),
        ])
        .limit(limit)
        .offset(offset)
        .all(),
  );
}

export async function getMyHostedParticipationRequests(
  userId: string,
  db: any,
) {
  const requestStatuses = [
    "PENDING",
    "APPROVED",
    "REJECTED",
    "WITHDRAWN",
    "CANCELLED",
  ];

  return withActiveHostAccess(
    { id: userId, role: "HOST" },
    db,
    async (transaction) => {
      const activities = await transaction.orm.public.Activity
        .where({ hostId: userId })
        .orderBy([
          (activity: { startsAt: any }) => activity.startsAt.asc(),
          (activity: { id: any }) => activity.id.asc(),
        ])
        .include("participations", (participations: any) =>
          participations
            .where((participation: any) => participation.status.in(requestStatuses))
            .include("user"),
        )
        .all();

      return activities.flatMap((activity: any) => {
        const requests = activity.participations;
        if (requests.length === 0) return [];

        return [
          {
            activity: {
              ...activity,
              approvedCount: requests.filter(
                (participation: any) => participation.status === "APPROVED",
              ).length,
            },
            requests,
          },
        ];
      });
    },
  );
}



export async function updateActivity(
  activityId: string,
  input: z.infer<typeof updateActivitySchema>,
  user: RequestingUser,
  db: any,
) {
  return withActiveHostAccess(user, db, async (transaction) => {
    // Serialize capacity and date changes with participation approvals.
    const activity = await transaction.orm.public.Activity.whereUnique({
      id: activityId,
    }).forUpdate().first();

    if (!activity) {
      throw new GraphQLError("Activity not found.", {
        extensions: { code: "NOT_FOUND" },
      });
    }

    // 2. Check ownership
    if (user.role !== "ADMIN" && activity.hostId !== user.id) {
      throw new GraphQLError("You are not authorized to edit this activity.", {
        extensions: { code: "FORBIDDEN" },
      });
    }

    // 3. Check activity status
    if (activity.status === "CANCELLED" || activity.status === "COMPLETED") {
      throw new GraphQLError(
        "Cancelled or completed activities cannot be edited.",
        { extensions: { code: "BAD_USER_INPUT" } },
      );
    }

    // 4. Validate category if being changed
    if (input.categoryId !== undefined) {
      const category =
        await transaction.orm.public.ActivityCategory.whereUnique({
          id: input.categoryId,
        }).first();

      if (!category || !category.isActive) {
        throw new GraphQLError("Selected activity category is unavailable.", {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }
    }

    // 5. Validate the combined dates
    const nextStartsAt =
      input.startsAt !== undefined
        ? new Date(input.startsAt)
        : activity.startsAt;

    const nextEndsAt =
      input.endsAt !== undefined
        ? input.endsAt
          ? new Date(input.endsAt)
          : null
        : activity.endsAt;

    if (nextEndsAt && nextEndsAt <= nextStartsAt) {
      throw new GraphQLError("End date must be later than start date.", {
        extensions: { code: "BAD_USER_INPUT" },
      });
    }

    // 6. Prevent capacity from going below approved participants
    if (input.capacity !== undefined) {
      const { approvedCount } =
        await transaction.orm.public.Participation.where({
          activityId,
          status: "APPROVED",
        }).aggregate((aggregate: { count: () => number }) => ({
          approvedCount: aggregate.count(),
        }));

      if (input.capacity < approvedCount) {
        throw new GraphQLError(
          `Capacity cannot be lower than the ${approvedCount} approved participants.`,
          { extensions: { code: "BAD_USER_INPUT" } },
        );
      }
    }

    // 7. Build update data
    const updateData = {
      ...(input.title !== undefined && {
        title: input.title,
      }),
      ...(input.description !== undefined && {
        description: input.description,
      }),
      ...(input.coverImage !== undefined && {
        coverImage: input.coverImage,
      }),
      ...(input.categoryId !== undefined && {
        categoryId: input.categoryId,
      }),
      ...(input.locationName !== undefined && {
        locationName: input.locationName,
      }),
      ...(input.address !== undefined && {
        address: input.address,
      }),
      ...(input.startsAt !== undefined && {
        startsAt: nextStartsAt,
      }),
      ...(input.endsAt !== undefined && {
        endsAt: nextEndsAt,
      }),
      ...(input.capacity !== undefined && {
        capacity: input.capacity,
      }),
    };

    // 8. Update the activity
    const updatedActivity = await transaction.orm.public.Activity.where(
      user.role === "ADMIN"
        ? { id: activityId }
        : { id: activityId, hostId: user.id },
    ).update(updateData);

    if (!updatedActivity) {
      throw new GraphQLError("Unable to update activity.", {
        extensions: { code: "INTERNAL_SERVER_ERROR" },
      });
    }

    return updatedActivity;
  });
}


export async function publishActivity(
  activityId: string,
  user: RequestingUser,
  db: any,
) {
  return withActiveHostAccess(user, db, async (transaction) => {
    // 1. Find activity
    const activity = await transaction.orm.public.Activity.whereUnique({
      id: activityId,
    }).first();

    if (!activity) {
      throw new GraphQLError("Activity not found.", {
        extensions: { code: "NOT_FOUND" },
      });
    }

    // 2. Check ownership
    if (user.role !== "ADMIN" && activity.hostId !== user.id) {
      throw new GraphQLError(
        "You are not authorized to publish this activity.",
        { extensions: { code: "FORBIDDEN" } },
      );
    }

    // 3. Only drafts can be published
    if (activity.status !== "DRAFT") {
      throw new GraphQLError("Only draft activities can be published.", {
        extensions: { code: "BAD_USER_INPUT" },
      });
    }

    const validation = createActivitySchema.safeParse({
      title: activity.title,
      description: activity.description,
      coverImage: activity.coverImage,
      categoryId: activity.categoryId,
      locationName: activity.locationName,
      address: activity.address,
      startsAt: activity.startsAt.toISOString(),
      endsAt: activity.endsAt?.toISOString() ?? null,
      capacity: activity.capacity,
    });

    if (!validation.success) {
      throw new GraphQLError(
        "Activity details must be complete and valid before publishing.",
        {
          extensions: {
            code: "BAD_USER_INPUT",
            validationErrors: validation.error.issues.map((issue) => ({
              field: issue.path.join("."),
              message: issue.message,
            })),
          },
        },
      );
    }

    // 4. Activity must be in the future
    if (activity.startsAt <= new Date()) {
      throw new GraphQLError(
        "An activity must have a future start date to be published.",
        { extensions: { code: "BAD_USER_INPUT" } },
      );
    }

    // 5. Category must still be active
    const category = await transaction.orm.public.ActivityCategory.whereUnique({
      id: activity.categoryId,
    }).first();

    if (!category || !category.isActive) {
      throw new GraphQLError("This activity's category is unavailable.", {
        extensions: { code: "BAD_USER_INPUT" },
      });
    }

    // 6. Update only if the activity is still a draft
    const updatedActivity =
      user.role === "ADMIN"
        ? await transaction.orm.public.Activity.where({
            id: activityId,
            status: "DRAFT",
          }).update({ status: "PUBLISHED" })
        : await transaction.orm.public.Activity.where({
            id: activityId,
            hostId: user.id,
            status: "DRAFT",
          }).update({ status: "PUBLISHED" });

    if (!updatedActivity) {
      throw new GraphQLError(
        "Activity could not be published. Its status may have changed.",
        { extensions: { code: "CONFLICT" } },
      );
    }

    return updatedActivity;
  });
}

export async function cancelActivity(
  activityId: string,
  user: RequestingUser,
  db: any,
) {
  return withActiveHostAccess(user, db, async (transaction) => {
    // 1. Find activity
    const activity = await transaction.orm.public.Activity.whereUnique({
      id: activityId,
    }).first();

    if (!activity) {
      throw new GraphQLError("Activity not found.", {
        extensions: { code: "NOT_FOUND" },
      });
    }

    // 2. Check ownership
    if (user.role !== "ADMIN" && activity.hostId !== user.id) {
      throw new GraphQLError(
        "You are not authorized to cancel this activity.",
        { extensions: { code: "FORBIDDEN" } },
      );
    }

    // 3. Only published activities can be cancelled
    if (activity.status !== "PUBLISHED") {
      throw new GraphQLError("Only published activities can be cancelled.", {
        extensions: { code: "BAD_USER_INPUT" },
      });
    }

    // 4. Update only if the activity is still published
    const updatedActivity =
      user.role === "ADMIN"
        ? await transaction.orm.public.Activity.where({
            id: activityId,
            status: "PUBLISHED",
          }).update({ status: "CANCELLED" })
        : await transaction.orm.public.Activity.where({
            id: activityId,
            hostId: user.id,
            status: "PUBLISHED",
          }).update({ status: "CANCELLED" });

    if (!updatedActivity) {
      throw new GraphQLError(
        "Activity could not be cancelled. Its status may have changed.",
        { extensions: { code: "CONFLICT" } },
      );
    }

    return updatedActivity;
  });
}

async function reviewParticipationRequest(
  participationId: string,
  status: "APPROVED" | "REJECTED",
  user: RequestingUser,
  db: any,
) {
  const result = await withActiveHostAccess(user, db, async (transaction) => {
    const existingParticipation =
      await transaction.orm.public.Participation.whereUnique({
        id: participationId,
      }).first();

    if (!existingParticipation) {
      throw new GraphQLError("Participation request not found.", {
        extensions: { code: "NOT_FOUND" },
      });
    }

    const activity = await transaction.orm.public.Activity
      .whereUnique({ id: existingParticipation.activityId })
      .forUpdate()
      .first();

    if (!activity) {
      throw new GraphQLError("Activity not found.", {
        extensions: { code: "NOT_FOUND" },
      });
    }

    if (activity.hostId !== user.id) {
      throw new GraphQLError(
        "You are not authorized to manage requests for this activity.",
        { extensions: { code: "FORBIDDEN" } },
      );
    }

    const participation =
      await transaction.orm.public.Participation.whereUnique({
        id: participationId,
      }).first();

    if (!participation || participation.activityId !== activity.id) {
      throw new GraphQLError("Participation request not found.", {
        extensions: { code: "NOT_FOUND" },
      });
    }

    if (participation.status !== "PENDING") {
      throw new GraphQLError(
        "Only pending participation requests can be processed.",
        { extensions: { code: "CONFLICT" } },
      );
    }

    if (status === "APPROVED") {
      if (activity.status === "CANCELLED") {
        throw new GraphQLError(
          "Cancelled activities cannot approve participation requests.",
          { extensions: { code: "BAD_USER_INPUT" } },
        );
      }

      if (activity.status !== "PUBLISHED") {
        throw new GraphQLError(
          "Only published activities can approve participation requests.",
          { extensions: { code: "BAD_USER_INPUT" } },
        );
      }

      // Advance the locked row version so stricter isolation levels reject stale waiters.
      await transaction.orm.public.Activity
        .where({ id: activity.id })
        .update({ updatedAt: new Date() });

      const { approvedCount } =
        await transaction.orm.public.Participation.where({
          activityId: activity.id,
          status: "APPROVED",
        }).aggregate((aggregate: { count: () => number }) => ({
          approvedCount: aggregate.count(),
        }));

      if (activity.startsAt <= new Date()) {
        throw new GraphQLError(
          "Participation requests cannot be approved after the activity has started.",
          { extensions: { code: "BAD_USER_INPUT" } },
        );
      }

      if (approvedCount >= activity.capacity) {
        throw new GraphQLError("This activity is full.", {
          extensions: { code: "CONFLICT" },
        });
      }
    }

    const updatedParticipation = await transaction.orm.public.Participation
      .where({
        id: participationId,
        activityId: activity.id,
        status: "PENDING",
      })
      .update({ status });

    if (!updatedParticipation) {
      throw new GraphQLError(
        "Participation request has already been processed.",
        { extensions: { code: "CONFLICT" } },
      );
    }

    const host = await transaction.orm.public.User
      .whereUnique({ id: user.id })
      .select("name")
      .first();

    const isApproved = status === "APPROVED";

    const notification = await createNotification(
      {
        recipientId: participation.userId,
        actorId: user.id,
        activityId: activity.id,
        participationId: participation.id,
        type: isApproved
          ? "JOIN_REQUEST_APPROVED"
          : "JOIN_REQUEST_REJECTED",
        title: isApproved
          ? "Your request was approved"
          : "Your request was declined",
        message: isApproved
          ? `${host?.name ?? "The host"} approved your request to join "${activity.title}".`
          : `${host?.name ?? "The host"} declined your request to join "${activity.title}".`,
      },
      transaction,
    );

    return { participation: updatedParticipation, notification };
  });

  emitNotification(result.notification);
  void sendPushNotification(result.notification, db).catch((error) => {
    console.error("Could not dispatch browser push notification.", error);
  });
  return result.participation;
}

export async function approveParticipationRequest(
  participationId: string,
  user: RequestingUser,
  db: any,
) {
  return reviewParticipationRequest(participationId, "APPROVED", user, db);
}

export async function rejectParticipationRequest(
  participationId: string,
  user: RequestingUser,
  db: any,
) {
  return reviewParticipationRequest(participationId, "REJECTED", user, db);
}


export async function requestToJoinActivity(
  activityId: string,
  userId: string,
  db: any
) {
  let participationCreateAttempted = false;

  try {
    const result = await db.transaction(async (transaction: any) => {
      const activity = await transaction.orm.public.Activity
        .whereUnique({ id: activityId })
        .forUpdate()
        .first();

      if (!activity) {
        throw new GraphQLError("Activity not found.", {
          extensions: { code: "NOT_FOUND" },
        });
      }

      if (activity.status !== "PUBLISHED") {
        throw new GraphQLError(
          "This activity is not accepting join requests.",
          { extensions: { code: "BAD_USER_INPUT" } }
        );
      }

      if (activity.hostId === userId) {
        throw new GraphQLError(
          "You cannot join your own activity.",
          { extensions: { code: "FORBIDDEN" } }
        );
      }

      const existingParticipation = await transaction.orm.public.Participation
        .where({ activityId, userId })
        .first();

      if (existingParticipation) {
        return { participation: existingParticipation, notification: null };
      }

      if (activity.startsAt <= new Date()) {
        throw new GraphQLError(
          "You cannot join an activity that has already started.",
          { extensions: { code: "BAD_USER_INPUT" } }
        );
      }

      const { approvedCount } =
        await transaction.orm.public.Participation
          .where({
            activityId,
            status: "APPROVED",
          })
          .aggregate((aggregate: { count: () => number }) => ({
            approvedCount: aggregate.count(),
          }));

      if (approvedCount >= activity.capacity) {
        throw new GraphQLError(
          "This activity is full.",
          { extensions: { code: "CONFLICT" } }
        );
      }

      participationCreateAttempted = true;
      const participation = await transaction.orm.public.Participation.create({
        activityId,
        userId,
        status: "PENDING",
      });

      const requester = await transaction.orm.public.User
        .whereUnique({ id: userId })
        .select("name")
        .first();

      const notification = await createNotification(
        {
          recipientId: activity.hostId,
          actorId: userId,
          activityId: activity.id,
          participationId: participation.id,
          type: "ACTIVITY_JOIN_REQUEST",
          title: "New activity join request",
          message: `${requester?.name ?? "Someone"} requested to join "${activity.title}".`,
        },
        transaction,
      );

      return { participation, notification };
    });

    if (result.notification) {
      emitNotification(result.notification);
      void sendPushNotification(result.notification, db);
    }

    return result.participation;
  } catch (error) {
    if (participationCreateAttempted) {
      const participationAfterConflict = await db.orm.public.Participation
        .where({ activityId, userId })
        .first();

      if (participationAfterConflict) {
        return participationAfterConflict;
      }
    }

    throw error;
  }
}


export async function getMyParticipation(
  activityId: string,
  userId: string,
  db: any
) {
  const participation = await db.orm.public.Participation
    .where({
      activityId,
      userId,
    })
    .first();

  return participation;
}

export async function getMyParticipations(
  userId: string,
  db: any
) {
  return await db.orm.public.Participation
    .where({ userId })
    .orderBy([
      (participation: { updatedAt: any }) => participation.updatedAt.desc(),
      (participation: { id: any }) => participation.id.desc(),
    ])
    .include("activity", (activity: any) =>
      activity.include("host").include("category"),
    )
    .all();
}