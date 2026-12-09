"use client";

import { useMutation, useQuery } from "@apollo/client/react";
import Image from "next/image";
import { CalendarDays, ChevronDown, MapPin, Users } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  APPROVE_PARTICIPATION_REQUEST,
  MY_HOSTED_PARTICIPATION_REQUESTS,
  REJECT_PARTICIPATION_REQUEST,
  type HostParticipationRequest,
  type HostParticipationRequestGroup,
  type ParticipationStatus,
} from "@/lib/graphql/operations/participation";
import {
  getRequestErrorMessage,
  isUnauthenticatedError,
} from "@/lib/graphql/errors";
import { useAuthContext } from "@/providers/auth-provider";
import { formatDateTime } from "@/utils/date.utils";
import { personInitials } from "@/utils/format.utils";

type RequestFilter = "ALL" | "PENDING" | "APPROVED" | "REJECTED";
type ReviewAction = "approve" | "reject";
type SelectedRequest = {
  action: ReviewAction;
  activityTitle: string;
  request: HostParticipationRequest;
};

const requestFilters: { value: RequestFilter; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
];

const statusLabels: Record<ParticipationStatus, string> = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  WITHDRAWN: "Withdrawn",
  CANCELLED: "Cancelled",
};

function RequestReviewDialog({
  selection,
  error,
  isSubmitting,
  onClose,
  onConfirm,
}: {
  selection: SelectedRequest | null;
  error: string | null;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selection && !dialog.open) {
      dialog.showModal();
    } else if (!selection && dialog.open) {
      dialog.close();
    }

    return () => {
      if (dialog.open) dialog.close();
    };
  }, [selection]);

  const isApproval = selection?.action === "approve";

  return (
    <dialog
      aria-describedby="participation-review-description"
      aria-labelledby="participation-review-heading"
      className="ui-modal"
      onCancel={(event) => {
        event.preventDefault();
        if (!isSubmitting) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) onClose();
      }}
      ref={dialogRef}
    >
      <h2 className="type-heading" id="participation-review-heading">
        {isApproval ? "Approve participation request?" : "Reject participation request?"}
      </h2>
      {selection && (
        <p
          className="mt-3 text-sm leading-6 text-[var(--color-secondary-text)]"
          id="participation-review-description"
        >
          {isApproval ? "Accept" : "Reject"}{" "}
          <strong className="text-[var(--color-deep-brown)]">
            {selection.request.user.name}
          </strong>
          ’s request to join{" "}
          <strong className="text-[var(--color-deep-brown)]">
            {selection.activityTitle}
          </strong>
          ?
        </p>
      )}
      {error && (
        <p className="edit-profile-server-error mt-4" role="alert">
          {error}
        </p>
      )}
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          className="ui-button ui-button-secondary"
          disabled={isSubmitting}
          onClick={onClose}
          type="button"
        >
          Go Back
        </button>
        <button
          aria-busy={isSubmitting}
          className="ui-button ui-button-primary"
          disabled={isSubmitting || !selection}
          onClick={onConfirm}
          type="button"
        >
          {isSubmitting && (
            <span aria-hidden="true" className="auth-spinner" />
          )}
          {isSubmitting
            ? isApproval
              ? "Approving…"
              : "Rejecting…"
            : isApproval
              ? "Confirm Approval"
              : "Confirm Rejection"}
        </button>
      </div>
    </dialog>
  );
}

function ParticipationRequestCard({
  request,
  disabled,
  activityFull,
  activityUnavailable,
  onReview,
}: {
  request: HostParticipationRequest;
  disabled: boolean;
  activityFull: boolean;
  activityUnavailable: boolean;
  onReview: (request: HostParticipationRequest, action: ReviewAction) => void;
}) {
  const { user } = request;
  const profileImage = user.profileImage?.trim() || null;

  return (
    <article className="flex flex-col gap-4 border-t border-[var(--color-borders)] py-5 sm:flex-row sm:items-start">
      <div
        aria-label={`${user.name}'s profile picture`}
        className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full bg-[var(--color-muted-beige)] text-sm font-semibold text-[var(--color-deep-brown)]"
        role="img"
      >
        {profileImage ? (
          <Image
            alt=""
            className="h-full w-full object-cover"
            height={56}
            src={profileImage}
            unoptimized
            width={56}
          />
        ) : (
          <span aria-hidden="true">{personInitials(user.name, "U")}</span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="type-heading text-lg">{user.name}</h3>
          <span
            className={`ui-badge participation-badge is-${request.status.toLowerCase()}`}
          >
            {statusLabels[request.status]}
          </span>
        </div>
        <p className="mt-1 text-xs text-[var(--color-secondary-text)]">
          Requested {formatDateTime(request.createdAt)}
        </p>
        {user.bio?.trim() && (
          <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[var(--color-secondary-text)]">
            {user.bio}
          </p>
        )}
        {user.location?.trim() && (
          <p className="mt-2 flex items-center gap-2 text-sm text-[var(--color-secondary-text)]">
            <MapPin aria-hidden="true" size={15} />
            {user.location}
          </p>
        )}
      </div>
      {request.status === "PENDING" && (
        <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">
          <button
            className="ui-button ui-button-primary"
            disabled={disabled || activityFull || activityUnavailable}
            onClick={() => onReview(request, "approve")}
            title={
              activityFull
                ? "This activity is full."
                : activityUnavailable
                  ? "Approvals are unavailable for this activity."
                  : undefined
            }
            type="button"
          >
            Approve
          </button>
          <button
            className="ui-button ui-button-secondary"
            disabled={disabled}
            onClick={() => onReview(request, "reject")}
            type="button"
          >
            Reject
          </button>
        </div>
      )}
    </article>
  );
}

function ActivityRequestSection({
  group,
  requests,
  expanded,
  disabled,
  now,
  onToggle,
  onReview,
}: {
  group: HostParticipationRequestGroup;
  requests: HostParticipationRequest[];
  expanded: boolean;
  disabled: boolean;
  now: number | null;
  onToggle: () => void;
  onReview: (request: HostParticipationRequest, action: ReviewAction) => void;
}) {
  const { activity } = group;
  const pendingCount = group.requests.filter(
    (request) => request.status === "PENDING",
  ).length;
  const activityFull = activity.approvedCount >= activity.capacity;
  const hasStarted =
    now !== null && Date.parse(activity.startsAt) <= now;
  const activityUnavailable =
    activity.status !== "PUBLISHED" || hasStarted;
  const panelId = `activity-requests-${activity.id}`;

  return (
    <section className="ui-card mt-4 overflow-hidden p-0">
      <button
        aria-controls={panelId}
        aria-expanded={expanded}
        className="flex w-full flex-wrap items-center justify-between gap-4 p-4 text-left sm:p-5"
        onClick={onToggle}
        type="button"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate type-heading text-lg">
            {activity.title}
          </span>
          <span className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[var(--color-secondary-text)]">
            <span className="flex items-center gap-2">
              <CalendarDays aria-hidden="true" size={15} />
              {formatDateTime(activity.startsAt)}
            </span>
            <span className="flex items-center gap-2">
              <Users aria-hidden="true" size={15} />
              {activity.approvedCount} / {activity.capacity} approved
            </span>
            <span>{pendingCount} pending</span>
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          {activityFull && (
            <span className="ui-badge text-red-700">Activity Full</span>
          )}
          <ChevronDown
            aria-hidden="true"
            className={`transition-transform${expanded ? " rotate-180" : ""}`}
            size={18}
          />
        </span>
      </button>
      {expanded && (
        <div className="px-4 pb-2 sm:px-5" id={panelId}>
          {activityUnavailable && (
            <p className="mb-3 text-sm text-[var(--color-secondary-text)]">
              {activity.status === "CANCELLED"
                ? "This activity has been cancelled."
                : hasStarted
                  ? "This activity has started."
                  : "This activity is not published."}
            </p>
          )}
          {requests.map((request) => (
            <ParticipationRequestCard
              activityFull={activityFull}
              activityUnavailable={activityUnavailable}
              disabled={disabled}
              key={request.id}
              onReview={onReview}
              request={request}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default function ParticipationRequestsPage() {
  const { clearAuthentication } = useAuthContext();
  const [selectedFilter, setSelectedFilter] = useState<RequestFilter>("ALL");
  const [expandedActivityIds, setExpandedActivityIds] = useState<Set<string>>(
    () => new Set(),
  );
  const initializedActivityIds = useRef(new Set<string>());
  const reviewInProgress = useRef(false);
  const [selection, setSelection] = useState<SelectedRequest | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [submittingRequestId, setSubmittingRequestId] = useState<string | null>(
    null,
  );
  const [feedback, setFeedback] = useState<string | null>(null);
  const [now, setNow] = useState<number | null>(null);
  const {
    data,
    loading,
    error,
    refetch,
  } = useQuery(MY_HOSTED_PARTICIPATION_REQUESTS, {
    fetchPolicy: "network-only",
  });
  const [approveRequest] = useMutation(APPROVE_PARTICIPATION_REQUEST);
  const [rejectRequest] = useMutation(REJECT_PARTICIPATION_REQUEST);

  useEffect(() => {
    if (isUnauthenticatedError(error)) clearAuthentication();
  }, [clearAuthentication, error]);

  useEffect(() => {
    const refetchWhenVisible = () => {
      if (document.visibilityState === "visible") void refetch();
    };

    window.addEventListener("focus", refetchWhenVisible);
    document.addEventListener("visibilitychange", refetchWhenVisible);
    return () => {
      window.removeEventListener("focus", refetchWhenVisible);
      document.removeEventListener("visibilitychange", refetchWhenVisible);
    };
  }, [refetch]);

  const groups = useMemo(
    () => data?.myHostedParticipationRequests ?? [],
    [data?.myHostedParticipationRequests],
  );

  useEffect(() => {
    const updateTime = () => setNow(Date.now());
    updateTime();
    const timer = setInterval(updateTime, 60_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setExpandedActivityIds((current) => {
      const next = new Set(current);
      for (const group of groups) {
        const activityId = group.activity.id;
        if (initializedActivityIds.current.has(activityId)) continue;
        initializedActivityIds.current.add(activityId);
        if (group.requests.some((request) => request.status === "PENDING")) {
          next.add(activityId);
        }
      }
      return next;
    });
  }, [groups]);

  const requestCounts: Record<RequestFilter, number> = {
    ALL: 0,
    PENDING: 0,
    APPROVED: 0,
    REJECTED: 0,
  };
  for (const group of groups) {
    for (const request of group.requests) {
      requestCounts.ALL += 1;
      if (request.status in requestCounts) {
        requestCounts[request.status as Exclude<RequestFilter, "ALL">] += 1;
      }
    }
  }

  const visibleGroups = groups.flatMap((group) => {
    const requests =
      selectedFilter === "ALL"
        ? group.requests
        : group.requests.filter((request) => request.status === selectedFilter);
    return requests.length > 0 ? [{ group, requests }] : [];
  });

  function openReview(
    group: HostParticipationRequestGroup,
    request: HostParticipationRequest,
    action: ReviewAction,
  ) {
    if (request.status !== "PENDING" || reviewInProgress.current) return;
    setFeedback(null);
    setReviewError(null);
    setSelection({ action, activityTitle: group.activity.title, request });
  }

  async function confirmReview() {
    if (!selection || reviewInProgress.current) return;

    const currentSelection = selection;
    if (currentSelection.request.status !== "PENDING") return;
    reviewInProgress.current = true;
    setSubmittingRequestId(currentSelection.request.id);
    setReviewError(null);

    try {
      const { data: result } =
        currentSelection.action === "approve"
          ? await approveRequest({
              variables: { participationId: currentSelection.request.id },
            })
          : await rejectRequest({
              variables: { participationId: currentSelection.request.id },
            });
      const updatedRequest =
        currentSelection.action === "approve"
          ? result?.approveParticipationRequest
          : result?.rejectParticipationRequest;
      if (!updatedRequest) {
        throw new Error("The server returned no updated participation request.");
      }

      setFeedback(
        `${currentSelection.request.user.name}’s request was ${
          currentSelection.action === "approve" ? "approved" : "rejected"
        }.`,
      );
      setSelection(null);
    } catch (requestError) {
      if (isUnauthenticatedError(requestError)) clearAuthentication();
      setReviewError(
        getRequestErrorMessage(
          requestError,
          "We couldn’t update this request. Please try again.",
        ),
      );
    } finally {
      reviewInProgress.current = false;
      setSubmittingRequestId(null);
    }
  }

  function toggleActivity(activityId: string) {
    setExpandedActivityIds((current) => {
      const next = new Set(current);
      if (next.has(activityId)) next.delete(activityId);
      else next.add(activityId);
      return next;
    });
  }

  return (
    <section>
      <div>
        <p className="eyebrow">HOST WORKSPACE</p>
        <h1 className="type-display mt-1 text-3xl sm:text-4xl">
          Participation Requests
        </h1>
        <p className="mt-2 max-w-2xl text-[var(--color-secondary-text)]">
          Review and respond to people who want to join your activities.
        </p>
      </div>

      <div
        aria-label="Filter participation requests by status"
        className="mt-7 flex flex-wrap gap-2 border-b border-[var(--color-borders)] pb-3"
        role="group"
      >
        {requestFilters.map(({ value, label }) => (
          <button
            aria-pressed={selectedFilter === value}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              selectedFilter === value
                ? "bg-[var(--color-action)] text-white"
                : "bg-white text-[var(--color-secondary-text)] hover:bg-[var(--color-muted-beige)]"
            }`}
            key={value}
            onClick={() => setSelectedFilter(value)}
            type="button"
          >
            {label}
            <span className="ml-2 opacity-80">{requestCounts[value]}</span>
          </button>
        ))}
      </div>

      {feedback && (
        <p className="mt-4 text-sm text-green-800" role="status">
          {feedback}
        </p>
      )}

      {loading ? (
        <div
          aria-busy="true"
          className="grid min-h-48 place-items-center"
          role="status"
        >
          <span aria-label="Loading participation requests" className="auth-spinner" />
        </div>
      ) : error ? (
        <div className="ui-card mt-6" role="alert">
          <h2 className="type-heading">We couldn’t load participation requests.</h2>
          <p className="mt-2 text-sm text-[var(--color-secondary-text)]">
            Please check your connection and try again.
          </p>
          <button
            className="ui-button ui-button-secondary mt-4"
            onClick={() => void refetch()}
            type="button"
          >
            Try again
          </button>
        </div>
      ) : visibleGroups.length === 0 ? (
        <div className="ui-card mt-6 py-10 text-center">
          <h2 className="type-heading text-lg">
            {groups.length === 0
              ? "No participation requests yet"
              : `No ${selectedFilter.toLowerCase()} requests`}
          </h2>
          <p className="mt-2 text-sm text-[var(--color-secondary-text)]">
            {groups.length === 0
              ? "Requests for your activities will appear here."
              : "Try another status filter to see more requests."}
          </p>
        </div>
      ) : (
        <div className="mt-5">
          {visibleGroups.map(({ group, requests }) => (
            <ActivityRequestSection
              disabled={submittingRequestId !== null}
              expanded={expandedActivityIds.has(group.activity.id)}
              group={group}
              key={group.activity.id}
              now={now}
              onReview={(request, action) =>
                openReview(group, request, action)
              }
              onToggle={() => toggleActivity(group.activity.id)}
              requests={requests}
            />
          ))}
        </div>
      )}

      <RequestReviewDialog
        error={reviewError}
        isSubmitting={submittingRequestId !== null}
        onClose={() => {
          if (submittingRequestId !== null) return;
          setReviewError(null);
          setSelection(null);
        }}
        onConfirm={() => void confirmReview()}
        selection={selection}
      />
    </section>
  );
}
