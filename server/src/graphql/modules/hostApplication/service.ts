import { GraphQLError } from "graphql";
import type { GraphQLContext } from "../../context.js";
import type {
  rejectHostApplicationSchema,
  submitHostApplicationSchema,
} from "./validation.js";
import type { z } from "zod";

type Database = GraphQLContext["db"];

const notFoundError = (message: string) =>
  new GraphQLError(message, { extensions: { code: "NOT_FOUND" } });

const conflictError = (message: string) =>
  new GraphQLError(message, { extensions: { code: "CONFLICT" } });

export async function submitHostApplication(
  userId: string,
  input: z.infer<typeof submitHostApplicationSchema>,
  db: Database,
) {
  return db.transaction(async (tx: any) => {
    const user = await tx.orm.public.User
      .whereUnique({ id: userId })
      .forUpdate()
      .first();

    if (!user) {
      throw new GraphQLError("User account not found.", {
        extensions: { code: "UNAUTHENTICATED" },
      });
    }

    if (user.role !== "USER") {
      throw new GraphQLError(
        user.role === "HOST"
          ? "Approved hosts cannot submit another host application."
          : "Only users can submit a host application.",
        { extensions: { code: "FORBIDDEN" } },
      );
    }

    const pendingApplication = await tx.orm.public.HostApplication
      .where({ userId, status: "PENDING" })
      .first();

    if (pendingApplication) {
      throw conflictError("You already have a pending host application.");
    }

    const approvedApplication = await tx.orm.public.HostApplication
      .where({ userId, status: "APPROVED" })
      .first();

    if (approvedApplication) {
      throw new GraphQLError(
        "Approved hosts cannot submit another host application.",
        { extensions: { code: "FORBIDDEN" } },
      );
    }

    const categories = await tx.orm.public.ActivityCategory
      .where((category: any) => category.id.in(input.categoryIds))
      .where({ isActive: true })
      .select("id")
      .all();

    if (categories.length !== input.categoryIds.length) {
      throw new GraphQLError(
        "One or more selected activity categories are missing or inactive.",
        { extensions: { code: "BAD_USER_INPUT" } },
      );
    }

    const application = await tx.orm.public.HostApplication.create({
      userId,
      motivation: input.motivation,
      hasOrganizedBefore: input.hasOrganizedBefore,
    });

    for (const categoryId of input.categoryIds) {
      await tx.orm.public.HostApplicationCategory.create({
        hostApplicationId: application.id,
        categoryId,
      });
    }

    return application;
  });
}

export async function getLatestHostApplication(
  userId: string,
  db: Database,
) {
  return db.orm.public.HostApplication
    .where({ userId })
    .orderBy([
      (application: any) => application.createdAt.desc(),
      (application: any) => application.id.desc(),
    ])
    .first();
}

export async function getMyHostProfile(userId: string, db: Database) {
  return db.orm.public.HostProfile
    .where({ userId })
    .first();
}

export async function getHostApplicationHistory(
  userId: string,
  db: Database,
) {
  return db.orm.public.HostApplication
    .where({ userId })
    .orderBy([
      (application: any) => application.createdAt.desc(),
      (application: any) => application.id.desc(),
    ])
    .all();
}

export async function getPendingHostApplications(db: Database) {
  return db.orm.public.HostApplication
    .where({ status: "PENDING" })
    .orderBy([
      (application: any) => application.createdAt.asc(),
      (application: any) => application.id.asc(),
    ])
    .all();
}

export async function getHostApplicationById(
  id: string,
  db: Database,
) {
  return db.orm.public.HostApplication
    .whereUnique({ id })
    .first();
}

export async function approveHostApplication(
  id: string,
  adminUserId: string,
  db: Database,
) {
  return db.transaction(async (tx: any) => {
    const application = await tx.orm.public.HostApplication
      .whereUnique({ id })
      .forUpdate()
      .first();

    if (!application) {
      throw notFoundError("Host application not found.");
    }

    if (application.status !== "PENDING") {
      throw conflictError("Only pending host applications can be approved.");
    }

    const user = await tx.orm.public.User
      .whereUnique({ id: application.userId })
      .forUpdate()
      .first();

    if (!user) {
      throw notFoundError("Applicant account not found.");
    }

    if (user.role !== "USER") {
      throw conflictError("Applicant is no longer eligible for host approval.");
    }

    const reviewedAt = new Date();
    const updatedApplication = await tx.orm.public.HostApplication
      .where({ id, status: "PENDING" })
      .update({
        status: "APPROVED",
        reviewedById: adminUserId,
        reviewedAt,
        rejectionReason: null,
      });

    if (!updatedApplication) {
      throw conflictError("Host application has already been reviewed.");
    }

    await tx.orm.public.User
      .whereUnique({ id: application.userId })
      .update({ role: "HOST" });

    await tx.orm.public.HostProfile.create({
      userId: application.userId,
      status: "ACTIVE",
    });

    return updatedApplication;
  });
}

export async function rejectHostApplication(
  id: string,
  adminUserId: string,
  input: z.infer<typeof rejectHostApplicationSchema>,
  db: Database,
) {
  return db.transaction(async (tx: any) => {
    const application = await tx.orm.public.HostApplication
      .whereUnique({ id })
      .forUpdate()
      .first();

    if (!application) {
      throw notFoundError("Host application not found.");
    }

    if (application.status !== "PENDING") {
      throw conflictError("Only pending host applications can be rejected.");
    }

    const updatedApplication = await tx.orm.public.HostApplication
      .where({ id, status: "PENDING" })
      .update({
        status: "REJECTED",
        reviewedById: adminUserId,
        reviewedAt: new Date(),
        rejectionReason: input.rejectionReason,
      });

    if (!updatedApplication) {
      throw conflictError("Host application has already been reviewed.");
    }

    return updatedApplication;
  });
}

async function updateHostAccess(
  hostUserId: string,
  status: "SUSPENDED" | "REVOKED",
  db: Database,
) {
  return db.transaction(async (tx: any) => {
    const hostProfile = await tx.orm.public.HostProfile
      .where({ userId: hostUserId })
      .forUpdate()
      .first();

    if (!hostProfile) {
      throw notFoundError("Approved host profile not found.");
    }

    if (hostProfile.status === "REVOKED") {
      throw conflictError("Host access has already been revoked.");
    }

    if (status === "SUSPENDED" && hostProfile.status !== "ACTIVE") {
      throw conflictError("Only active hosts can be suspended.");
    }

    const updatedProfile = await tx.orm.public.HostProfile
      .where({ userId: hostUserId, status: hostProfile.status })
      .update({ status });

    if (!updatedProfile) {
      throw conflictError("Host access status changed before the update.");
    }

    return updatedProfile;
  });
}

export async function suspendHost(hostUserId: string, db: Database) {
  return updateHostAccess(hostUserId, "SUSPENDED", db);
}

export async function revokeHostAccess(hostUserId: string, db: Database) {
  return updateHostAccess(hostUserId, "REVOKED", db);
}
