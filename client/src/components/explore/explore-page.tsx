import ExploreHeader from "@/components/explore/explore-header";
import ExploreInteractive from "@/components/explore/explore-interactive";
import type { ExploreActivity } from "@/types/activity";

export default function ExplorePage({
  activities,
}: {
  activities: ExploreActivity[];
}) {
  return (
    <div className="explore-backdrop explore-page-backdrop">
      <main className="explore-shell explore-page-shell">
        <ExploreHeader />
        <ExploreInteractive activities={activities} />
      </main>
    </div>
  );
}
