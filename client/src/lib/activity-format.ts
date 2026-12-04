import type { ExploreActivity } from "@/types/activity";

type ActivityDateFormat = "dateTime" | "date" | "time" | "compactTime";

export function availableSpots(
  activity: Pick<ExploreActivity, "capacity" | "approvedCount">,
) {
  return Math.max(0, activity.capacity - activity.approvedCount);
}

function formatActivityTimestamp(
  value: string | number | Date | null | undefined,
  format: ActivityDateFormat,
  fallback: string,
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

  const formatOptions: Intl.DateTimeFormatOptions =
    format === "dateTime"
      ? { dateStyle: "medium", timeStyle: "short" }
      : format === "date"
        ? { dateStyle: "medium" }
        : {
            hour: format === "compactTime" ? "numeric" : "2-digit",
            minute: "2-digit",
          };

  return new Intl.DateTimeFormat("en-IN", {
    ...formatOptions,
    timeZone: "Asia/Kolkata",
  }).format(date);
}

export function formatActivityDate(
  value: string | number | Date | null | undefined,
  fallback = "Date TBD",
): string {
  return formatActivityTimestamp(value, "time", fallback);
}

export function formatActivityDateTime(
  value: string | number | Date | null | undefined,
  fallback = "Date TBD",
): string {
  return formatActivityTimestamp(value, "dateTime", fallback);
}

export function formatActivityDateOnly(
  value: string | number | Date | null | undefined,
  fallback = "Date TBD",
): string {
  return formatActivityTimestamp(value, "date", fallback);
}

export function formatActivityTime(
  value: string | number | Date | null | undefined,
  fallback = "Date TBD",
): string {
  return formatActivityTimestamp(value, "compactTime", fallback);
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
