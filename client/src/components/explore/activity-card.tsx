import Link from "next/link";
import { Clock3, MapPin } from "lucide-react";
import { formatTime } from "@/utils/date.utils";
import type { ExploreActivity } from "@/types/activity";

const activityDateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  weekday: "short",
  timeZone: "Asia/Kolkata",
});

export default function ActivityCard({
  activity,
}: {
  activity: ExploreActivity;
}) {
  const parsedDate = new Date(activity.startsAt);
  const dateParts = Number.isNaN(parsedDate.getTime())
    ? null
    : activityDateFormatter.formatToParts(parsedDate);
  const month = dateParts?.find((part) => part.type === "month")?.value;
  const day = dateParts?.find((part) => part.type === "day")?.value;
  const weekday = dateParts?.find((part) => part.type === "weekday")?.value;

  return (
    <Link
      aria-label={`${activity.title}, ${activity.locationName}, ${formatTime(activity.startsAt)}`}
      className="activity-card ui-card"
      href={`/activities/${activity.id}`}
    >
      <div
        aria-label={activity.title}
        className="activity-card-image"
        role="img"
        style={{
          backgroundImage: `linear-gradient(180deg, transparent 48%, color-mix(in srgb, var(--color-deep-brown) 38%, transparent) 100%), url("${activity.coverImage ?? ""}")`,
        }}
      >
        <span className="activity-category-badge ui-badge">{activity.category.name}</span>
      </div>

      <div className="activity-card-content">
        <div className="activity-card-heading">
          <h2>{activity.title}</h2>
          <time
            className="activity-card-date"
            dateTime={activity.startsAt}
          >
            <span className="activity-card-weekday">{weekday ?? "—"}</span>
            <span className="activity-card-day">{day ?? "—"}</span>
            <span className="activity-card-month">{month ?? "TBD"}</span>
          </time>
        </div>

        <div className="activity-card-meta">
          <p className="activity-card-location" title={activity.locationName}>
            <MapPin aria-hidden="true" size={14} strokeWidth={1.6} />
            <span>{activity.locationName}</span>
          </p>
          <p className="activity-card-time">
            <Clock3 aria-hidden="true" size={14} strokeWidth={1.6} />
            <time dateTime={activity.startsAt}>
              {formatTime(activity.startsAt, "Time TBD")}
            </time>
          </p>
        </div>
      </div>
    </Link>
  );
}
