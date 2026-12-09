"use client";

import { CombinedGraphQLErrors } from "@apollo/client/errors";
import { useMutation, useQuery } from "@apollo/client/react";
import Link from "next/link";
import { CalendarDays, MapPin, Pencil, Plus, Send, Users } from "lucide-react";
import { useRef, useState } from "react";
import ActivityCancellationDialog from "@/components/host-dashboard/activity-cancellation-dialog";
import {
  CANCEL_ACTIVITY,
  MY_HOSTED_ACTIVITIES,
  PUBLISH_ACTIVITY,
  type GraphQLActivity,
} from "@/lib/graphql/operations/activities";
import {
  activityStatusLabels,
  getActivityStatusLabel,
} from "@/lib/activity-format";
import {
  getRequestErrorMessage,
  isUnauthenticatedError,
} from "@/lib/graphql/errors";
import { useAuthContext } from "@/providers/auth-provider";
import { formatDateTime } from "@/utils/date.utils";

const pageSize = 20;
type ActivityFilter = "ALL" | GraphQLActivity["status"];

type PublishFeedback = {
  activityId: string;
  kind: "error" | "success";
  message: string;
};

type CancellationFeedback = {
  activityId: string;
  message: string;
};

function getPublishErrorMessage(error: unknown): string {
  if (CombinedGraphQLErrors.is(error)) {
    const validationMessages = error.errors.flatMap((graphQLError) => {
      const validationErrors = graphQLError.extensions?.validationErrors;
      if (!Array.isArray(validationErrors)) return [];

      return validationErrors.flatMap((validationError) => {
        if (
          typeof validationError !== "object" ||
          validationError === null ||
          !("message" in validationError) ||
          typeof validationError.message !== "string"
        ) {
          return [];
        }

        return [validationError.message];
      });
    });

    if (validationMessages.length > 0) {
      return validationMessages.join(" ");
    }
  }

  return getRequestErrorMessage(
    error,
    "We couldn’t publish this activity. Please try again.",
  );
}

function HostedActivityCard({
  activity,
  cancellationFeedback,
  isCancelDisabled,
  isCancelling,
  isPublishDisabled,
  isPublishing,
  onCancel,
  onPublish,
  publishFeedback,
}: {
  activity: GraphQLActivity;
  cancellationFeedback: CancellationFeedback | null;
  isCancelDisabled: boolean;
  isCancelling: boolean;
  isPublishDisabled: boolean;
  isPublishing: boolean;
  onCancel: (activity: GraphQLActivity) => void;
  onPublish: (activity: GraphQLActivity) => void;
  publishFeedback: PublishFeedback | null;
}) {
  const canEdit =
    activity.status === "DRAFT" || activity.status === "PUBLISHED";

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
      {(canEdit || publishFeedback || cancellationFeedback) && (
        <div className="flex shrink-0 flex-col gap-2 sm:items-end">
          <div className="flex flex-wrap gap-2">
            {canEdit && (
              <Link
                className="ui-button ui-button-secondary"
                href={`/host/activities/${activity.id}/edit`}
              >
                <Pencil aria-hidden="true" size={16} />
                Edit
              </Link>
            )}
            {activity.status === "DRAFT" && (
              <button
                aria-busy={isPublishing}
                className="ui-button ui-button-primary"
                disabled={isPublishDisabled}
                onClick={() => onPublish(activity)}
                type="button"
              >
                {isPublishing ? (
                  <span aria-hidden="true" className="auth-spinner" />
                ) : (
                  <Send aria-hidden="true" size={16} />
                )}
                {isPublishing ? "Publishing…" : "Publish"}
              </button>
            )}
            {activity.status === "PUBLISHED" && (
              <button
                aria-busy={isCancelling}
                className="ui-button ui-button-secondary"
                disabled={isCancelDisabled}
                onClick={() => onCancel(activity)}
                type="button"
              >
                {isCancelling && (
                  <span aria-hidden="true" className="auth-spinner" />
                )}
                {isCancelling ? "Cancelling…" : "Cancel Activity"}
              </button>
            )}
          </div>
          {publishFeedback && (
            <p
              className={
                publishFeedback.kind === "error"
                  ? "max-w-72 text-sm text-red-700"
                  : "max-w-72 text-sm text-green-800"
              }
              role={publishFeedback.kind === "error" ? "alert" : "status"}
            >
              {publishFeedback.message}
            </p>
          )}
          {cancellationFeedback && (
            <p className="max-w-72 text-sm text-green-800" role="status">
              {cancellationFeedback.message}
            </p>
          )}
        </div>
      )}
    </article>
  );
}

export default function HostedActivitiesPage() {
  const [selectedFilter, setSelectedFilter] = useState<ActivityFilter>("ALL");
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState(false);
  const [publishingActivityId, setPublishingActivityId] = useState<
    string | null
  >(null);
  const [publishFeedback, setPublishFeedback] =
    useState<PublishFeedback | null>(null);
  const [activityToCancel, setActivityToCancel] =
    useState<GraphQLActivity | null>(null);
  const [cancellationError, setCancellationError] = useState<string | null>(
    null,
  );
  const [cancellationFeedback, setCancellationFeedback] =
    useState<CancellationFeedback | null>(null);
  const [cancellingActivityId, setCancellingActivityId] = useState<
    string | null
  >(null);
  const publishLock = useRef(false);
  const cancellationLock = useRef(false);
  const { clearAuthentication } = useAuthContext();
  const [publishActivity] = useMutation(PUBLISH_ACTIVITY);
  const [cancelActivity] = useMutation(CANCEL_ACTIVITY);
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

  async function handlePublish(activity: GraphQLActivity) {
    if (publishLock.current) return;

    publishLock.current = true;
    setPublishingActivityId(activity.id);
    setPublishFeedback(null);

    try {
      const { data: result } = await publishActivity({
        variables: { id: activity.id },
      });
      if (!result?.publishActivity) {
        throw new Error("The server returned no published activity.");
      }

      setSelectedFilter("ALL");
      setPublishFeedback({
        activityId: activity.id,
        kind: "success",
        message: "Activity published and now visible in Explore.",
      });
    } catch (requestError) {
      if (isUnauthenticatedError(requestError)) {
        clearAuthentication();
        return;
      }

      setPublishFeedback({
        activityId: activity.id,
        kind: "error",
        message: getPublishErrorMessage(requestError),
      });
    } finally {
      publishLock.current = false;
      setPublishingActivityId(null);
    }
  }

  function openCancellationDialog(activity: GraphQLActivity) {
    setCancellationError(null);
    setActivityToCancel(activity);
  }

  async function handleConfirmCancellation() {
    if (!activityToCancel || cancellationLock.current) return;

    const activity = activityToCancel;
    cancellationLock.current = true;
    setCancellingActivityId(activity.id);
    setCancellationError(null);

    try {
      const { data: result } = await cancelActivity({
        variables: { id: activity.id },
      });
      if (!result?.cancelActivity) {
        throw new Error("The server returned no cancelled activity.");
      }

      setSelectedFilter("CANCELLED");
      setCancellationFeedback({
        activityId: activity.id,
        message: "Activity cancelled. It remains in your activity history.",
      });
      setActivityToCancel(null);
    } catch (requestError) {
      if (isUnauthenticatedError(requestError)) {
        clearAuthentication();
      }
      setCancellationError(
        getRequestErrorMessage(
          requestError,
          "We couldn’t cancel this activity. Please try again.",
        ),
      );
    } finally {
      cancellationLock.current = false;
      setCancellingActivityId(null);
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
            <HostedActivityCard
              activity={activity}
              cancellationFeedback={
                cancellationFeedback?.activityId === activity.id
                  ? cancellationFeedback
                  : null
              }
              isCancelDisabled={cancellingActivityId !== null}
              isCancelling={cancellingActivityId === activity.id}
              isPublishDisabled={publishingActivityId !== null}
              isPublishing={publishingActivityId === activity.id}
              key={activity.id}
              onCancel={openCancellationDialog}
              onPublish={handlePublish}
              publishFeedback={
                publishFeedback?.activityId === activity.id
                  ? publishFeedback
                  : null
              }
            />
          ))}
          {loadMoreErrorMessage}
          {loadMoreControl}
        </div>
      )}
      <ActivityCancellationDialog
        activity={activityToCancel}
        error={cancellationError}
        isSubmitting={cancellingActivityId !== null}
        onConfirmCancellation={() => void handleConfirmCancellation()}
        onKeepActivity={() => {
          if (cancellingActivityId !== null) return;
          setCancellationError(null);
          setActivityToCancel(null);
        }}
      />
    </section>
  );
}
