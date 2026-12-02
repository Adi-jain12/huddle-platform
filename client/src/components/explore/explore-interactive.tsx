"use client";

import { useState } from "react";
import ActivityResults from "@/components/explore/activity-results";
import SearchBar from "@/components/explore/search-bar";
import {
  getActivityFilters,
  getSearchCriteria,
  useExploreActivities,
} from "@/hooks/use-explore-activities";
import type { ExploreSearchState } from "@/lib/explore-search";
import type { ActivitiesData } from "@/lib/graphql/operations/activities";
import type { ActivityCategory } from "@/types/activity";

interface ExploreInteractiveProps {
  activities: ActivitiesData["activities"];
  categories: ActivityCategory[];
  state: ExploreSearchState;
}

export default function ExploreInteractive({
  activities,
  categories,
  state,
}: ExploreInteractiveProps) {
  const [searchDraft, setSearchDraft] = useState(() => getSearchCriteria(state));
  const {
    applySearch,
    applyFilters,
    setSort,
    setOffset,
    resetSearchAndFilters,
    activeFilterCount,
  } = useExploreActivities(state);

  const { location, sort, limit, offset } = state;
  const filters = getActivityFilters(state);

  return (
    <>
      <div className="explore-search-wrap">
        <SearchBar
          categories={categories}
          onChange={setSearchDraft}
          onSearch={() => applySearch(searchDraft)}
          value={searchDraft}
        />
      </div>
      <ActivityResults
        activeFilterCount={activeFilterCount}
        activities={activities}
        categories={categories}
        filters={filters}
        limit={limit}
        location={location}
        offset={offset}
        onApplyFilters={applyFilters}
        onOffsetChange={setOffset}
        onReset={resetSearchAndFilters}
        onSortChange={setSort}
        sort={sort}
      />
    </>
  );
}
