"use client";

import ExploreHeader from "@/components/explore/explore-header";

export default function ExploreError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="explore-backdrop explore-page-backdrop">
      <main className="explore-shell explore-page-shell">
        <ExploreHeader />
        <section
          aria-labelledby="activities-error-heading"
          className="activity-results"
        >
          <div className="empty-activities" role="alert">
            <h2 className="type-display" id="activities-error-heading">
              Couldn’t load activities
            </h2>
            <p>Please try again in a moment.</p>
            <button
              className="empty-reset-button ui-button ui-button-secondary"
              onClick={reset}
              type="button"
            >
              Try again
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
