"use client";

import Modal from "@/components/ui/modal";
import type { GraphQLActivity } from "@/lib/graphql/operations/activities";

type ActivityCancellationDialogProps = {
  activity: GraphQLActivity | null;
  isSubmitting: boolean;
  onKeepActivity: () => void;
  onConfirmCancellation: () => void;
};

export default function ActivityCancellationDialog({
  activity,
  isSubmitting,
  onKeepActivity,
  onConfirmCancellation,
}: ActivityCancellationDialogProps) {
  return (
    <Modal
      describedBy={activity ? "cancel-activity-description" : undefined}
      isOpen={activity !== null}
      labelledBy="cancel-activity-heading"
      onClose={() => {
        if (!isSubmitting) onKeepActivity();
      }}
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
    </Modal>
  );
}
