import ExploreHeader from "@/components/explore/explore-header";
import ExploreInteractive from "@/components/explore/explore-interactive";
import type { ExploreSearchState } from "@/lib/explore-search";
import type {
  ActivityCategoriesData,
  ActivitiesData,
} from "@/lib/graphql/operations/activities";

export default function ExplorePage({
  activities,
  categories,
  state,
}: {
  activities: ActivitiesData["activities"];
  categories: ActivityCategoriesData["activityCategories"];
  state: ExploreSearchState;
}) {
  return (
    <div className="explore-backdrop explore-page-backdrop explore-results-backdrop">
      <main className="explore-shell explore-page-shell explore-results-shell">
        <ExploreHeader />
        <ExploreInteractive
          key={JSON.stringify(state)}
          activities={activities}
          categories={categories}
          state={state}
        />
      </main>
    </div>
  );
}
