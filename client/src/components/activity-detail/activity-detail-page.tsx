import ExploreHeader from "@/components/explore/explore-header";
import {
  availableSpots,
  personInitials,
} from "@/lib/activity-format";
import type { ActivityDetails } from "@/lib/graphql/operations/activities";

function formatDetailDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date TBD";

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

export default function ActivityDetailPage({
  activity,
}: {
  activity: ActivityDetails;
}) {
  const spots = availableSpots(activity);

  return (
    <div className="explore-backdrop explore-page-backdrop">
      <main className="explore-shell explore-page-shell">
        <ExploreHeader />
        <article className="activity-detail">
          <div className="activity-detail-layout">
            <div
              aria-label={activity.title}
              className="activity-detail-image"
              role="img"
              style={
                activity.coverImage
                  ? {
                      backgroundImage: `linear-gradient(180deg, transparent 48%, color-mix(in srgb, var(--color-deep-brown) 28%, transparent) 100%), url("${activity.coverImage}")`,
                    }
                  : undefined
              }
            >
              <span className="activity-category-badge ui-badge">
                {activity.category.name}
              </span>
            </div>

            <div className="activity-detail-copy">
              <p className="detail-eyebrow">{activity.locationName}</p>
              <h1 className="type-display">{activity.title}</h1>
              <div className="detail-facts">
                <span>
                  <strong>
                    {formatDetailDate(activity.startsAt)}
                    {activity.endsAt
                      ? ` – ${formatDetailDate(activity.endsAt)}`
                      : ""}
                  </strong>
                </span>
                <span>
                  <strong>
                    {spots === 0 ? "Fully booked" : `${spots} spots left`}
                  </strong>
                </span>
              </div>
              <p className="detail-description">{activity.description}</p>
              <div className="detail-host">
                <span aria-hidden="true" className="host-avatar detail-host-avatar">
                  {personInitials(activity.host.name)}
                </span>
                <span>
                  <span className="detail-host-caption">Hosted by</span>
                  <strong>{activity.host.name}</strong>
                </span>
              </div>
              <div className="detail-address">
                <strong>Where you’ll meet</strong>
                <span>{activity.address ?? activity.locationName}</span>
              </div>
            </div>
          </div>
        </article>
      </main>
    </div>
  );
}
