"use client";

import { CombinedGraphQLErrors } from "@apollo/client/errors";
import { useQuery } from "@apollo/client/react";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ExploreHeader from "@/components/explore/explore-header";
import { formatActivityDateTime } from "@/lib/activity-format";
import {
  MY_PARTICIPATIONS,
  type MyActivityParticipation,
  type ParticipationStatus,
} from "@/lib/graphql/operations/participation";
import { useAuthContext } from "@/providers/auth-provider";

const statusLabels: Record<ParticipationStatus, string> = {
  PENDING: "Waiting for approval",
  APPROVED: "Approved",
  REJECTED: "Not approved",
  WITHDRAWN: "Withdrawn",
  CANCELLED: "Cancelled",
};

const statusTabLabels: Record<ParticipationStatus, string> = {
  PENDING: "Waiting for approval",
  APPROVED: "You’re going!",
  REJECTED: "Not approved",
  WITHDRAWN: "Withdrawn",
  CANCELLED: "Cancelled",
};

const statusDescriptions: Record<ParticipationStatus, string> = {
  PENDING: "These requests are waiting for a host’s response.",
  APPROVED: "These are activities you’ve been approved to attend.",
  REJECTED: "Not every plan works out, but there are more to discover.",
  WITHDRAWN: "Requests you’ve withdrawn are listed here.",
  CANCELLED: "Activities cancelled by the host are listed here.",
};

const participationStatuses: ParticipationStatus[] = [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "WITHDRAWN",
  "CANCELLED",
];

function isUnauthenticated(error: unknown) {
  return (
    CombinedGraphQLErrors.is(error) &&
    error.errors.some(
      (graphQLError) => graphQLError.extensions?.code === "UNAUTHENTICATED",
    )
  );
}

function MyActivityCard({
  participation,
}: {
  participation: MyActivityParticipation;
}) {
  const { activity, status } = participation;

  return (
    <Link
      aria-label={`View ${activity.title}, ${statusLabels[status]}`}
      className="my-activity-card ui-card"
      href={`/activities/${activity.id}`}
    >
      <div
        aria-label={`${activity.title} cover`}
        className={`my-activity-cover${activity.coverImage ? "" : " is-fallback"}`}
        role="img"
        style={
          activity.coverImage
            ? {
                backgroundImage: `linear-gradient(180deg, transparent 48%, color-mix(in srgb, var(--color-deep-brown) 30%, transparent) 100%), url("${activity.coverImage}")`,
              }
            : undefined
        }
      >
        {!activity.coverImage && (
          <span aria-hidden="true" className="my-activity-cover-mark">
            huddle
          </span>
        )}
      </div>
      <div className="my-activity-card-content">
        <div className="my-activity-card-heading">
          <span className="my-activity-category">{activity.category.name}</span>
          <span className={`participation-badge is-${status.toLowerCase()}`}>
            {statusLabels[status]}
          </span>
        </div>
        <h3 className="type-heading">{activity.title}</h3>
        <p className="my-activity-fact">
          <CalendarDays aria-hidden="true" size={16} strokeWidth={1.5} />
          <span>{formatActivityDateTime(activity.startsAt, "Date TBD")}</span>
        </p>
        <p className="my-activity-fact">
          <MapPin aria-hidden="true" size={16} strokeWidth={1.5} />
          <span>{activity.locationName}</span>
        </p>
        <span aria-hidden="true" className="my-activity-action">
          View Activity
          <ArrowRight size={16} strokeWidth={1.7} />
        </span>
      </div>
    </Link>
  );
}

export default function MyActivitiesPage() {
  const router = useRouter();
  const { status: authStatus, clearAuthentication } = useAuthContext();
  const [selectedStatus, setSelectedStatus] =
    useState<ParticipationStatus | null>(null);
  const { data, loading, error, refetch } = useQuery(MY_PARTICIPATIONS, {
    skip: authStatus !== "authenticated",
    fetchPolicy: "network-only",
  });

  useEffect(() => {
    if (authStatus === "unauthenticated") {
      const query = new URLSearchParams({ returnTo: "/my-activities" });
      router.replace(`/login?${query.toString()}`);
    }
  }, [authStatus, router]);

  useEffect(() => {
    if (isUnauthenticated(error)) clearAuthentication();
  }, [clearAuthentication, error]);

  const participations = data?.myParticipations ?? [];
  const statusCounts: Record<ParticipationStatus, number> = {
    PENDING: 0,
    APPROVED: 0,
    REJECTED: 0,
    WITHDRAWN: 0,
    CANCELLED: 0,
  };
  for (const participation of participations) {
    statusCounts[participation.status] += 1;
  }
  const activeStatus =
    selectedStatus ??
    participationStatuses.find((status) => statusCounts[status] > 0) ??
    "PENDING";
  const visibleParticipations = participations.filter(
    ({ status }) => status === activeStatus,
  );

  return (
    <div className="explore-backdrop explore-page-backdrop">
      <main className="explore-shell explore-page-shell">
        <ExploreHeader />
        <div className="my-activities-content">
          <header className="my-activities-intro">
            <p className="eyebrow">YOUR HUDDLE PLANS</p>
            <h1 className="type-display">My Activities</h1>
            <p>Keep track of your requests and the activities you’re going to.</p>
          </header>

          {authStatus === "loading" || authStatus === "unauthenticated" ? (
            <div className="my-activities-state" role="status">
              <span aria-hidden="true" className="auth-spinner" />
              <p>
                {authStatus === "loading"
                  ? "Checking your account…"
                  : "Taking you to sign in…"}
              </p>
            </div>
          ) : loading ? (
            <div className="my-activities-state" role="status">
              <span aria-hidden="true" className="auth-spinner" />
              <p>Loading your activities…</p>
            </div>
          ) : error ? (
            <div className="my-activities-state my-activities-error" role="alert">
              <h2>We couldn’t load your activities.</h2>
              <p>Please check your connection and try again.</p>
              <button
                className="ui-button ui-button-secondary"
                onClick={() => {
                  void refetch();
                }}
                type="button"
              >
                Try again
              </button>
            </div>
          ) : participations.length === 0 ? (
            <div className="my-activities-state my-activities-empty">
              <h2>You haven’t joined any activities yet.</h2>
              <p>Find something fun to do and send a request to join.</p>
              <Link className="ui-button ui-button-primary" href="/explore">
                Explore Activities
              </Link>
            </div>
          ) : (
            <>
              <div
                aria-label="Filter activities by status"
                className="my-activities-filters"
                role="group"
              >
                {participationStatuses.map((status) => (
                  <button
                    aria-label={`${statusTabLabels[status]}: ${
                      statusCounts[status]
                    } ${
                      statusCounts[status] === 1 ? "activity" : "activities"
                    }`}
                    aria-pressed={activeStatus === status}
                    className={`my-activities-filter${activeStatus === status ? " is-active" : ""}`}
                    key={status}
                    onClick={() => setSelectedStatus(status)}
                    type="button"
                  >
                    {statusTabLabels[status]}
                    <span aria-hidden="true" className="my-activities-filter-count">
                      {statusCounts[status]}
                    </span>
                  </button>
                ))}
              </div>
              <section
                aria-label={statusTabLabels[activeStatus]}
                className="my-activities-section"
              >
                <div className="my-activities-section-heading">
                  <div>
                    <h2 className="type-heading">
                      {statusTabLabels[activeStatus]}
                    </h2>
                    <p>{statusDescriptions[activeStatus]}</p>
                  </div>
                </div>
                {visibleParticipations.length > 0 ? (
                  <div className="my-activity-list">
                    {visibleParticipations.map((participation) => (
                      <MyActivityCard
                        key={participation.id}
                        participation={participation}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="my-activities-filter-empty">
                    No activities with this status yet.
                  </p>
                )}
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
