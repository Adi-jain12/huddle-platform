import type { ExploreActivity } from "@/types/activity";
import type { GraphQLActivity } from "@/lib/graphql/operations/activities";

export function availableSpots(
  activity: Pick<ExploreActivity, "capacity" | "approvedCount">,
) {
  return Math.max(0, activity.capacity - activity.approvedCount);
}

export function formatActivityPrice(price: number | null | undefined) {
  if (price === undefined) return "";
  if (price === null) return "";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

export const activityStatusLabels = {
  PUBLISHED: "Published",
  DRAFT: "Draft",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
} satisfies Record<GraphQLActivity["status"], string>;

export function getActivityStatusLabel(status: GraphQLActivity["status"]) {
  return activityStatusLabels[status];
}
