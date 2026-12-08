import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";
import {
  availableSpots,
  formatActivityPrice,
} from "@/lib/activity-format";
import { formatTime } from "@/utils/date.utils";
import { personInitials } from "@/utils/format.utils";
import type { ExploreActivity } from "@/types/activity";

export default function ActivityCard({
  activity,
}: {
  activity: ExploreActivity;
}) {
  const spots = availableSpots(activity);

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
        <span
          className={`activity-spots-badge ui-badge${spots === 0 ? " is-full" : ""}`}
        >
          {spots === 0 ? "Full" : `${spots} spots left`}
        </span>
      </div>

      <div className="activity-card-content">
        <h2 className="type-heading">{activity.title}</h2>
        <p className="activity-card-location">
          <MapPin aria-hidden="true" size={16} strokeWidth={1.3} />
          {activity.locationName}
        </p>
        <p className="activity-card-date">
          <CalendarDays aria-hidden="true" size={16} strokeWidth={1.3} />
          {formatTime(activity.startsAt)}
        </p>

        <div className="activity-card-footer">
          <span className="activity-host">
            <span aria-hidden="true" className="host-avatar">
              {personInitials(activity.host.name)}
            </span>
            <span className="activity-host-name">{activity.host.name}</span>
          </span>
          <span className="activity-price">
            <strong>{formatActivityPrice(activity.pricePerPerson)}</strong>
            {typeof activity.pricePerPerson === "number" && <span> / person</span>}
          </span>
        </div>
      </div>
    </Link>
  );
}
