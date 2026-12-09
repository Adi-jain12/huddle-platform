"use client";

import { useEffect, useRef } from "react";
import type { GraphQLActivity } from "@/lib/graphql/operations/activities";

type ActivityCancellationDialogProps = {
  activity: GraphQLActivity | null;
  error: string | null;
  isSubmitting: boolean;
  onKeepActivity: () => void;
  onConfirmCancellation: () => void;
};

export default function ActivityCancellationDialog({
  activity,
  error,
  isSubmitting,
  onKeepActivity,
  onConfirmCancellation,
}: ActivityCancellationDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isOpen = activity !== null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }

    return () => {
      if (dialog.open) dialog.close();
    };
  }, [isOpen]);

  return (
    <dialog
      aria-describedby={
        activity ? "cancel-activity-description" : undefined
      }
      aria-labelledby="cancel-activity-heading"
      className="ui-modal"
      onCancel={(event) => {
        event.preventDefault();
        if (!isSubmitting) onKeepActivity();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onKeepActivity();
        }
      }}
      ref={dialogRef}
    >
      <h2 className="type-heading" id="cancel-activity-heading">
        Confirm cancellation
      </h2>
      {activity && (
        <p
          className="mt-3 text-sm leading-6 text-[var(--color-secondary-text)]"
          id="cancel-activity-description"
        >
          <strong className="text-[var(--color-deep-brown)]">
            {activity.title}
          </strong>{" "}
          will no longer be available for participation. The activity and its
          existing participation records will be kept.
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
          onClick={onKeepActivity}
          type="button"
        >
          Keep Activity
        </button>
        <button
          aria-busy={isSubmitting}
          className="ui-button ui-button-primary"
          disabled={isSubmitting || !activity}
          onClick={onConfirmCancellation}
          type="button"
        >
          {isSubmitting && (
            <span aria-hidden="true" className="auth-spinner" />
          )}
          {isSubmitting ? "Cancelling…" : "Confirm Cancellation"}
        </button>
      </div>
    </dialog>
  );
}
