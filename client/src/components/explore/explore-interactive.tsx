"use client";

import ActivityResults from "@/components/explore/activity-results";
import SearchBar from "@/components/explore/search-bar";
import { useExploreActivities } from "@/hooks/use-explore-activities";
import type { ExploreActivity } from "@/types/activity";

export default function ExploreInteractive({
  activities,
}: {
  activities: ExploreActivity[];
}) {
  const {
    searchDraft,
    setSearchDraft,
    applySearch,
    filters,
    setFilters,
    sort,
    setSort,
    visibleActivities,
    activeFilterCount,
    resetSearchAndFilters,
  } = useExploreActivities(activities);

  return (
    <>
      <div className="explore-search-wrap">
        <SearchBar
          onChange={setSearchDraft}
          onSearch={applySearch}
          value={searchDraft}
        />
      </div>
      <ActivityResults
        activeFilterCount={activeFilterCount}
        activities={visibleActivities}
        filters={filters}
        onApplyFilters={setFilters}
        onReset={resetSearchAndFilters}
        onSortChange={setSort}
        sort={sort}
      />
    </>
  );
}
