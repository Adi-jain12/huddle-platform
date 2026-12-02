"use client";

import { useQuery } from "@apollo/client/react";
import ActivityResults from "@/components/explore/activity-results";
import SearchBar from "@/components/explore/search-bar";
import { useExploreActivities } from "@/hooks/use-explore-activities";
import { ACTIVITIES } from "@/lib/graphql/operations/activities";

export default function ExploreInteractive() {
  const { data, loading, error } = useQuery(ACTIVITIES);

  console.log("ExploreInteractive data:", data);
  const activities = data?.activities ?? [];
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
      {loading ? (
        <section aria-live="polite" className="activity-results">
          <div className="empty-activities" role="status">
            <span aria-hidden="true" className="empty-activities-icon">
              ✳
            </span>
            <h2>Loading activities</h2>
            <p>Finding activities for you…</p>
          </div>
        </section>
      ) : error ? (
        <section
          aria-labelledby="activities-error-heading"
          className="activity-results"
        >
          <div className="empty-activities" role="alert">
            <h2 id="activities-error-heading">Couldn’t load activities</h2>
            <p>{error.message}</p>
          </div>
        </section>
      ) : (
        <ActivityResults
          activeFilterCount={activeFilterCount}
          activities={visibleActivities}
          filters={filters}
          onApplyFilters={setFilters}
          onReset={resetSearchAndFilters}
          onSortChange={setSort}
          sort={sort}
        />
      )}
    </>
  );
}
