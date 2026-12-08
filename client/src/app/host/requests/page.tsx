import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Participation Requests | Host Dashboard",
};

export default function HostRequestsRoute() {
  return (
    <section>
      <p className="eyebrow">PARTICIPATION</p>
      <h1 className="type-display mt-1 text-3xl sm:text-4xl">
        Participation requests
      </h1>
      <p className="mt-2 max-w-2xl text-[var(--color-secondary-text)]">
        Review incoming requests for your activities.
      </p>
      <div className="ui-card mt-6">
        <h2 className="type-heading">Requests are not available yet</h2>
        <p className="mt-2 text-sm text-[var(--color-secondary-text)]">
          The current backend has no operation for listing participation
          requests by hosted activity. Approval and rejection actions are
          deferred.
        </p>
      </div>
    </section>
  );
}
