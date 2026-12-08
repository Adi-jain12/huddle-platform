import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Activity | Host Dashboard",
};

export default function HostCreateRoute() {
  return (
    <section>
      <p className="eyebrow">CREATE ACTIVITY</p>
      <h1 className="type-display mt-1 text-3xl sm:text-4xl">Create an activity</h1>
      <p className="mt-2 max-w-2xl text-[var(--color-secondary-text)]">
        Prepare a new Huddle for your community. The activity creation workflow
        will be available in the next milestone.
      </p>
      <div className="ui-card mt-6 max-w-2xl">
        <h2 className="type-heading">Activity creation form</h2>
        <p className="mt-2 text-sm text-[var(--color-secondary-text)]">
          This page is ready for the activity form and publishing workflow.
        </p>
      </div>
    </section>
  );
}
