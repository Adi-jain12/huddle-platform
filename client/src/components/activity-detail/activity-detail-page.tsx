"use client";

import { CombinedGraphQLErrors } from "@apollo/client/errors";
import { useMutation, useQuery } from "@apollo/client/react";
import {
  Activity as ActivityIcon,
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
  UsersRound,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import ExploreHeader from "@/components/explore/explore-header";
import {
  availableSpots,
  formatActivityDateOnly,
  formatActivityTime,
  personInitials,
} from "@/lib/activity-format";
import type { ActivityDetails } from "@/lib/graphql/operations/activities";
import {
  MY_PARTICIPATION,
  REQUEST_TO_JOIN_ACTIVITY,
  type ParticipationStatus,
} from "@/lib/graphql/operations/participation";
import { useAuthContext } from "@/providers/auth-provider";

type JoinFeedback = {
  message: string;
};

type JoinNotice = {
  kind: "success" | "error";
  buttonLabel: string;
  message: string;
};

const participationNotices: Record<ParticipationStatus, JoinNotice> = {
  PENDING: {
    kind: "success",
    buttonLabel: "Request Sent",
    message:
      "Your request has been sent. The host will review it and you’ll see an update here.",
  },
  APPROVED: {
    kind: "success",
    buttonLabel: "You’re In",
    message: "You’re in! Your participation has been approved.",
  },
  REJECTED: {
    kind: "error",
    buttonLabel: "Request Not Approved",
    message: "The host wasn’t able to approve your request.",
  },
  WITHDRAWN: {
    kind: "success",
    buttonLabel: "Request Withdrawn",
    message: "You withdrew your request.",
  },
  CANCELLED: {
    kind: "error",
    buttonLabel: "Participation Cancelled",
    message: "Your participation has been cancelled.",
  },
};

function isUnauthenticated(error: unknown) {
  return (
    CombinedGraphQLErrors.is(error) &&
    error.errors.some(
      (graphQLError) => graphQLError.extensions?.code === "UNAUTHENTICATED",
    )
  );
}

function getJoinErrorMessage(error: unknown) {
  if (CombinedGraphQLErrors.is(error)) {
    const graphQLError = error.errors[0];
    const code = graphQLError?.extensions?.code;
    const message = graphQLError?.message;

    if (code === "UNAUTHENTICATED") {
      return "Please sign in again to continue.";
    }
    if (code === "NOT_FOUND") {
      return "This activity is no longer available.";
    }
    if (message === "This activity is full.") {
      return "This activity is full.";
    }
    if (message === "You cannot join an activity that has already started.") {
      return "This activity has already started.";
    }
    if (message === "This activity is not accepting join requests.") {
      return "This activity is no longer accepting requests.";
    }
    if (message === "You cannot join your own activity.") {
      return "You can’t join an activity you’re hosting.";
    }
  }

  if (error instanceof Error && error.message === "Failed to fetch") {
    return "We couldn’t reach Huddle. Check your connection and try again.";
  }

  return "We couldn’t complete your request. Please try again.";
}

export default function ActivityDetailPage({
  activity,
}: {
  activity: ActivityDetails;
}) {
  const router = useRouter();
  const { status: authStatus, user, clearAuthentication } = useAuthContext();
  const spots = availableSpots(activity);
  const activityDate = formatActivityDateOnly(activity.startsAt, "Date TBD");
  const activityEndDate = activity.endsAt
    ? formatActivityDateOnly(activity.endsAt, "Date TBD")
    : null;
  const [feedback, setFeedback] = useState<JoinFeedback | null>(null);
  const [participationOverride, setParticipationOverride] = useState<{
    activityId: string;
    userId: string;
    status: ParticipationStatus;
  } | null>(null);
  const [startStatus, setStartStatus] = useState<{
    startsAt: string;
    hasStarted: boolean;
  } | null>(null);
  const submissionInProgress = useRef(false);
  const {
    data: participationData,
    loading: participationLoading,
    error: participationError,
    refetch: refetchParticipation,
  } = useQuery(MY_PARTICIPATION, {
    variables: { activityId: activity.id },
    skip: authStatus !== "authenticated",
    fetchPolicy: "network-only",
  });
  const [requestToJoin, { loading: submitting }] = useMutation(
    REQUEST_TO_JOIN_ACTIVITY,
  );

  useEffect(() => {
  let timer: ReturnType<typeof setTimeout> | undefined;

  function updateStartStatus() {
    const startTime = Date.parse(activity.startsAt);
    const remaining = startTime - Date.now();

    if (!Number.isFinite(startTime)) {
      setStartStatus({ startsAt: activity.startsAt, hasStarted: false });
      return;
    }

    if (remaining <= 0) {
      setStartStatus({ startsAt: activity.startsAt, hasStarted: true });
      return;
    }

    setStartStatus({ startsAt: activity.startsAt, hasStarted: false });

    timer = setTimeout(
      updateStartStatus,
      Math.min(remaining, 2_147_483_647),
    );
  }

  updateStartStatus();

  return () => {
    if (timer) clearTimeout(timer);
  };
}, [activity.startsAt]);

  useEffect(() => {
    if (isUnauthenticated(participationError)) {
      clearAuthentication();
    }
  }, [clearAuthentication, participationError]);

  const participation =
    authStatus === "authenticated" &&
    participationOverride?.activityId === activity.id &&
    participationOverride.userId === user?.id
      ? participationOverride.status
      : authStatus === "authenticated"
        ? participationData?.myParticipation?.status ?? null
        : null;
  const startStatusReady = startStatus?.startsAt === activity.startsAt;
  const hasStarted =
    (startStatusReady && startStatus?.hasStarted === true);
  const isFull = spots === 0;
  const isHost = authStatus === "authenticated" && activity.host.id === user?.id;
  const cannotJoin =
    activity.status !== "PUBLISHED" ||
    !startStatusReady ||
    hasStarted ||
    isFull ||
    isHost;
  const availabilityNotice: JoinNotice | null = (() => {
    if (activity.status === "CANCELLED") {
      return {
        kind: "error",
        buttonLabel: "Activity Cancelled",
        message: "This activity has been cancelled.",
      };
    }
    if (activity.status === "COMPLETED") {
      return {
        kind: "error",
        buttonLabel: "Activity Completed",
        message: "This activity has already ended.",
      };
    }
    if (activity.status !== "PUBLISHED") {
      return {
        kind: "error",
        buttonLabel: "Not Accepting Requests",
        message: "This activity isn’t accepting requests.",
      };
    }
    if (isHost) {
      return {
        kind: "error",
        buttonLabel: "You’re Hosting",
        message: "You can’t request to join your own activity.",
      };
    }
    if (isFull) {
      return {
        kind: "error",
        buttonLabel: "Fully Booked",
        message: "This activity has reached its participant limit.",
      };
    }
    if (hasStarted) {
      return {
        kind: "error",
        buttonLabel: "Activity Started",
        message: "This activity has already started, so new requests are closed.",
      };
    }
    if (!startStatusReady) {
      return {
        kind: "success",
        buttonLabel: "Checking Availability…",
        message: "Checking whether this activity is still open.",
      };
    }
    return null;
  })();
  const participationNotice = participation
    ? participationNotices[participation]
    : null;

  async function handleJoin() {
    setFeedback(null);

    if (authStatus === "unauthenticated") {
      const returnTo = `/activities/${encodeURIComponent(activity.id)}`;
      const query = new URLSearchParams({ returnTo });
      router.push(`/login?${query.toString()}`);
      return;
    }

    if (
      authStatus !== "authenticated" ||
      !user ||
      cannotJoin ||
      submitting ||
      submissionInProgress.current
    ) {
      return;
    }

    if (participationError) {
      return;
    }

    submissionInProgress.current = true;
    try {
      const { data } = await requestToJoin({
        variables: { activityId: activity.id },
      });

      if (!data) {
        throw new Error("The server returned no participation response.");
      }

      const nextStatus = data.requestToJoinActivity.status;
      setParticipationOverride({
        activityId: activity.id,
        userId: user.id,
        status: nextStatus,
      });
    } catch (error) {
      if (isUnauthenticated(error)) {
        clearAuthentication();
      }
      setFeedback({ message: getJoinErrorMessage(error) });
    } finally {
      submissionInProgress.current = false;
    }
  }

  const participationUnavailable =
    authStatus === "authenticated" &&
    (participationLoading || Boolean(participationError));
  const actionLabel = (() => {
    if (authStatus === "loading") return "Checking Account…";
    if (authStatus === "unauthenticated") {
      return availabilityNotice?.buttonLabel ?? "Log in to request to join";
    }
    if (participationLoading) return "Checking Your Request…";
    if (participationError) return "Unable to Check Request";
    if (participationNotice) return participationNotice.buttonLabel;
    if (availabilityNotice) return availabilityNotice.buttonLabel;
    if (submitting) return "Sending Request…";
    return "Join In";
  })();

  return (
    <div className="explore-backdrop explore-page-backdrop">
      <main className="explore-shell explore-page-shell activity-detail-shell">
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
            />

            <div className="activity-detail-content">
              <header className="activity-detail-copy">
                <p className="detail-eyebrow">{activity.category.name}</p>
                <h1 className="type-display">{activity.title}</h1>
                <div className="detail-host">
                  <span
                    aria-hidden="true"
                    className="host-avatar detail-host-avatar"
                  >
                    {personInitials(activity.host.name)}
                  </span>
                  <span className="detail-host-byline">
                    <span className="detail-host-caption">Hosted by</span>
                    <strong>{activity.host.name}</strong>
                  </span>
                </div>
              </header>

              <section
                aria-label="Activity details"
                className="activity-details-card"
              >
                <div className="activity-details-information">
                  <p className="detail-description">
                    {activity.description.trim() ||
                      "No description provided."}
                  </p>
                  <div className="activity-detail-row">
                    <MapPin aria-hidden="true" />
                    <strong>Location</strong>
                    <span>{activity.address ?? activity.locationName}</span>
                  </div>
                  <div className="activity-detail-row">
                    <UsersRound aria-hidden="true" />
                    <strong>Who can join</strong>
                    <span>No restrictions listed</span>
                  </div>
                  <div className="activity-detail-row">
                    <ActivityIcon aria-hidden="true" />
                    <strong>Activity</strong>
                    <span>{activity.category.name}</span>
                  </div>
                </div>

                <div className="activity-details-participation">
                  <div className="activity-date-time">
                    <div>
                      <CalendarDays aria-hidden="true" />
                      <strong>
                        {activityDate}
                        {activityEndDate && activityEndDate !== activityDate
                          ? ` – ${activityEndDate}`
                          : ""}
                      </strong>
                    </div>
                    <div>
                      <Clock3 aria-hidden="true" />
                      <strong>
                        {formatActivityTime(activity.startsAt, "Time TBD")}
                        {activity.endsAt
                          ? ` – ${formatActivityTime(activity.endsAt, "Time TBD")}`
                          : ""}
                      </strong>
                    </div>
                  </div>
                  <div className="activity-join-action">
                    <button
                      className="ui-button ui-button-primary"
                      disabled={
                        authStatus === "loading" ||
                        participationUnavailable ||
                        submitting ||
                        Boolean(participation) ||
                        cannotJoin
                      }
                      onClick={handleJoin}
                      type="button"
                    >
                      {submitting && (
                        <span
                          aria-hidden="true"
                          className="auth-spinner"
                        />
                      )}
                      {actionLabel}
                      {actionLabel === "Join In" && (
                        <ArrowRight aria-hidden="true" size={18} />
                      )}
                    </button>
                    {participationError &&
                      authStatus === "authenticated" && (
                        <div className="activity-join-feedback">
                          <p className="form-message form-message-error">
                            We couldn’t check your request. Please try again.
                          </p>
                          <button
                            className="text-button"
                            onClick={() => {
                              refetchParticipation().catch(
                                (error: unknown) => {
                                  setFeedback({
                                    message: getJoinErrorMessage(error),
                                  });
                                },
                              );
                            }}
                            type="button"
                          >
                            Try again
                          </button>
                        </div>
                      )}
                    {!participationError &&
                      (participationNotice || availabilityNotice) && (
                        <p
                          className={`form-message ${
                            (participationNotice ?? availabilityNotice)
                              ?.kind === "success"
                              ? "form-message-success"
                              : "form-message-error"
                          } activity-join-feedback`}
                          role="status"
                        >
                          {
                            (participationNotice ?? availabilityNotice)
                              ?.message
                          }
                        </p>
                      )}
                    {!participationError && feedback && (
                      <p
                        className="form-message form-message-error activity-join-feedback"
                        role="alert"
                      >
                        {feedback.message}
                      </p>
                    )}
                  </div>
                  <p className="activity-availability">
                    <UsersRound aria-hidden="true" />
                    {spots === 0
                      ? "No spots available"
                      : `${spots} ${spots === 1 ? "spot" : "spots"} available`}
                  </p>
                </div>
              </section>
            </div>
          </div>
        </article>
      </main>
    </div>
  );
}
