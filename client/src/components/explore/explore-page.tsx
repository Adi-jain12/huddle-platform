import ExploreHeader from "@/components/explore/explore-header";
import ExploreInteractive from "@/components/explore/explore-interactive";

export default function ExplorePage() {
  return (
    <div className="explore-backdrop explore-page-backdrop">
      <main className="explore-shell explore-page-shell">
        <ExploreHeader />
        <ExploreInteractive />
      </main>
    </div>
  );
}
