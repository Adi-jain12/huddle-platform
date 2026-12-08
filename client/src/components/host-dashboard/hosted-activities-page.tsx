"use client";

import { useQuery } from "@apollo/client/react";
import Link from "next/link";
import { CalendarDays, MapPin, Plus, Users } from "lucide-react";
import { useState } from "react";
import {
  MY_HOSTED_ACTIVITIES,
  type GraphQLActivity,
} from "@/lib/graphql/operations/activities";
import {
  activityStatusLabels,
  getActivityStatusLabel,
} from "@/lib/activity-format";
import { formatDateTime } from "@/utils/date.utils";

const pageSize = 20;
type ActivityFilter = "ALL" | GraphQLActivity["status"];

function HostedActivityCard({ activity }: { activity: GraphQLActivity }) {
  return (
    <article className="flex flex-col gap-4 border-b border-[var(--color-borders)] py-5 sm:flex-row sm:items-center">
      <div
        aria-label={
          activity.coverImage
            ? `${activity.title} cover`
            : `${activity.title} has no cover image`
        }
        className="h-40 shrink-0 rounded-xl bg-cover bg-center sm:h-24 sm:w-36"
        role="img"
        style={
          activity.coverImage
            ? { backgroundImage: `url("${activity.coverImage}")` }
            : { backgroundColor: "var(--color-muted-beige)" }
        }
      >
        {!activity.coverImage && (
          <span className="sr-only">No cover image</span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="type-heading text-lg">{activity.title}</h2>
          <span className="ui-badge">{getActivityStatusLabel(activity.status)}</span>
        </div>
        <p className="mt-1 text-sm text-[var(--color-secondary-text)]">
          {activity.category.name}
        </p>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[var(--color-secondary-text)]">
          <span className="flex items-center gap-2">
            <CalendarDays aria-hidden="true" size={16} />
            {formatDateTime(activity.startsAt)}
          </span>
          <span className="flex items-center gap-2">
            <MapPin aria-hidden="true" size={16} />
            {activity.locationName}
          </span>
          <span className="flex items-center gap-2">
            <Users aria-hidden="true" size={16} />
            {activity.approvedCount} going
          </span>
        </div>
      </div>
    </article>
  );
}

export default function HostedActivitiesPage() {
  const [selectedFilter, setSelectedFilter] = useState<ActivityFilter>("ALL");
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState(false);
  const { data, loading, error, refetch, fetchMore } = useQuery(
    MY_HOSTED_ACTIVITIES,
    {
      variables: { input: { limit: pageSize, offset: 0 } },
      fetchPolicy: "network-only",
    },
  );
  const activities = data?.myHostedActivities ?? [];
  const visibleActivities =
    selectedFilter === "ALL"
      ? activities
      : activities.filter((activity) => activity.status === selectedFilter);
  const statusFilters = Object.entries(activityStatusLabels).map(
    ([status, label]) => ({
      status: status as GraphQLActivity["status"],
      label: label === "Draft" ? "Drafts" : label,
    }),
  );

  async function loadMore() {
    setLoadingMore(true);
    setLoadMoreError(false);
    try {
      const result = await fetchMore({
        variables: {
          input: { limit: pageSize, offset: activities.length },
        },
        updateQuery: (previous, { fetchMoreResult }) => ({
          ...previous,
          myHostedActivities: [
            ...previous.myHostedActivities,
            ...fetchMoreResult.myHostedActivities,
          ],
        }),
      });
      if (result.data.myHostedActivities.length < pageSize) setHasMore(false);
    } catch {
      setLoadMoreError(true);
    } finally {
      setLoadingMore(false);
    }
  }

  const loadMoreControl =
    hasMore && activities.length >= pageSize ? (
      <button
        className="ui-button ui-button-secondary mt-5"
        disabled={loadingMore}
        onClick={() => void loadMore()}
        type="button"
      >
        {loadingMore ? "Loading…" : "Load more"}
      </button>
    ) : null;
  const loadMoreErrorMessage = loadMoreError ? (
    <div className="flex flex-wrap items-center gap-3 py-5" role="alert">
      <p className="text-sm text-[var(--color-secondary-text)]">
        More activities couldn’t be loaded.
      </p>
      <button
        className="ui-button ui-button-secondary"
        onClick={() => void loadMore()}
        type="button"
      >
        Try again
      </button>
    </div>
  ) : null;

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">HOST WORKSPACE</p>
          <h1 className="type-display mt-1 text-3xl sm:text-4xl">My Activities</h1>
          <p className="mt-2 text-[var(--color-secondary-text)]">
            Manage the activities you have created.
          </p>
        </div>
        <Link className="ui-button ui-button-primary" href="/host/create">
          <Plus aria-hidden="true" size={16} />
          Create Activity
        </Link>
      </div>

      <div
        aria-label="Filter activities by status"
        className="mt-7 flex flex-wrap gap-2 border-b border-[var(--color-borders)] pb-3"
        role="group"
      >
        <button
          aria-pressed={selectedFilter === "ALL"}
          className={`rounded-full px-4 py-2 text-sm font-semibold ${
            selectedFilter === "ALL"
              ? "bg-[var(--color-action)] text-white"
              : "bg-white text-[var(--color-secondary-text)] hover:bg-[var(--color-muted-beige)]"
          }`}
          onClick={() => setSelectedFilter("ALL")}
          type="button"
        >
          All
        </button>
        {statusFilters.map(({ status, label }) => (
          <button
            aria-pressed={selectedFilter === status}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              selectedFilter === status
                ? "bg-[var(--color-action)] text-white"
                : "bg-white text-[var(--color-secondary-text)] hover:bg-[var(--color-muted-beige)]"
            }`}
            key={status}
            onClick={() => setSelectedFilter(status)}
            type="button"
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div
          aria-busy="true"
          className="grid min-h-48 place-items-center"
          role="status"
        >
          <span aria-label="Loading activities" className="auth-spinner" />
        </div>
      ) : error ? (
        <div className="ui-card mt-6" role="alert">
          <h2 className="type-heading">We couldn’t load your activities.</h2>
          <button
            className="ui-button ui-button-secondary mt-4"
            onClick={() => void refetch()}
            type="button"
          >
            Try again
          </button>
        </div>
      ) : activities.length === 0 ? (
        <div className="py-16 text-center">
          <h2 className="type-heading text-xl">No activities yet</h2>
          <p className="mt-2 text-sm text-[var(--color-secondary-text)]">
            Create an activity to bring your community together.
          </p>
          <Link className="ui-button ui-button-primary mt-5" href="/host/create">
            <Plus aria-hidden="true" size={16} />
            Create Activity
          </Link>
        </div>
      ) : visibleActivities.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-sm text-[var(--color-secondary-text)]">
            {selectedFilter === "ALL"
              ? "No activities."
              : hasMore && activities.length >= pageSize
                ? `No ${activityStatusLabels[selectedFilter].toLowerCase()} activities in the activities loaded so far.`
                : `No ${activityStatusLabels[selectedFilter].toLowerCase()} activities.`}
          </p>
          {loadMoreErrorMessage}
          {loadMoreControl}
        </div>
      ) : (
        <div>
          {visibleActivities.map((activity) => (
            <HostedActivityCard activity={activity} key={activity.id} />
          ))}
          {loadMoreErrorMessage}
          {loadMoreControl}
        </div>
      )}
    </section>
  );
}
