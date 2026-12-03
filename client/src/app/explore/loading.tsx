import ExploreHeader from "@/components/explore/explore-header";

export default function ExploreLoading() {
  return (
    <div className="explore-backdrop explore-page-backdrop">
      <main className="explore-shell explore-page-shell">
        <ExploreHeader />
        <section aria-live="polite" className="activity-results">
          <div className="empty-activities" role="status">
            <span aria-hidden="true" className="empty-activities-icon">
              ✳
            </span>
            <h2 className="type-display">Loading activities</h2>
            <p>Finding activities for you…</p>
          </div>
        </section>
      </main>
    </div>
  );
}
