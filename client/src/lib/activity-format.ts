import type { ExploreActivity } from "@/types/activity";

export function availableSpots(
  activity: Pick<ExploreActivity, "capacity" | "approvedCount">,
) {
  return Math.max(0, activity.capacity - activity.approvedCount);
}

export function formatActivityDate(
  value: string | number | Date | null | undefined,
  fallback = "Date TBD"
): string {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }

  // Handle numeric strings like "1796466600000" (and 10-digit Unix seconds if needed)
  let normalized: string | number | Date = value;
  if (typeof value === "string" && /^\d+$/.test(value.trim())) {
    const num = Number(value.trim());
    normalized = value.trim().length === 10 ? num * 1000 : num;
  } else if (typeof value === "number" && value < 1e12) {
    normalized = value * 1000;
  }

  const date = normalized instanceof Date ? normalized : new Date(normalized);

  if (Number.isNaN(date.getTime())) {
    return fallback;
  }

  return new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

export function formatActivityPrice(price: number | null | undefined) {
  if (price === undefined) return "Price unavailable";
  if (price === null) return "Free";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

export function personInitials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}
