import type { ExploreActivity } from "@/types/activity";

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
