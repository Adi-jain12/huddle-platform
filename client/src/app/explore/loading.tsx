import ExploreHeader from "@/components/explore/explore-header";

export default function ExploreLoading() {
  return (
    <div className="explore-backdrop explore-page-backdrop">
      <main className="explore-shell explore-page-shell explore-results-shell">
        <ExploreHeader />
        <section
          aria-busy="true"
          aria-live="polite"
          className="explore-loading-state"
          role="status"
        >
          <span aria-hidden="true" className="auth-spinner" />
          <span className="sr-only">Loading activities</span>
        </section>
      </main>
    </div>
  );
}
