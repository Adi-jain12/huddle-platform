type DateFormat = "dateTime" | "date" | "time" | "compactTime";

function formatDateValue(
  value: string | number | Date | null | undefined,
  format: DateFormat,
  fallback: string,
): string {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }

  // Accept both Unix timestamps in seconds and timestamps in milliseconds.
  let normalized: string | number | Date = value;
  if (typeof value === "string" && /^\d+$/.test(value.trim())) {
    const numberValue = Number(value.trim());
    normalized = value.trim().length === 10 ? numberValue * 1000 : numberValue;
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

export function formatDateTime(
  value: string | number | Date | null | undefined,
  fallback = "Date TBD",
): string {
  return formatDateValue(value, "dateTime", fallback);
}

export function formatDateOnly(
  value: string | number | Date | null | undefined,
  fallback = "Date TBD",
): string {
  return formatDateValue(value, "date", fallback);
}

export function formatTime(
  value: string | number | Date | null | undefined,
  fallback = "Date TBD",
): string {
  return formatDateValue(value, "time", fallback);
}

export function formatCompactTime(
  value: string | number | Date | null | undefined,
  fallback = "Date TBD",
): string {
  return formatDateValue(value, "compactTime", fallback);
}

export function formatDateTimeLocalInput(
  value: string | number | Date | null | undefined,
): string {
  if (value === null || value === undefined || value === "") return "";

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const pad = (part: number) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
