"use client";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import ActivityCard from "@/components/explore/activity-card";
import FiltersDialog from "@/components/explore/filters-dialog";
import type {
  ActivityFilters,
  SortOption,
} from "@/hooks/use-explore-activities";
import { MAX_EXPLORE_OFFSET } from "@/lib/explore-search";
import type { ActivityCategory, ExploreActivity } from "@/types/activity";

interface ActivityResultsProps {
  activities: ExploreActivity[];
  categories: ActivityCategory[];
  activeFilterCount: number;
  filters: ActivityFilters;
  sort: SortOption;
  location: string;
  limit: number;
  offset: number;
  onApplyFilters: (filters: ActivityFilters) => void;
  onOffsetChange: (offset: number) => void;
  onReset: () => void;
  onSortChange: (sort: SortOption) => void;
}

export default function ActivityResults({
  activities,
  categories,
  activeFilterCount,
  filters,
  sort,
  location,
  limit,
  offset,
  onApplyFilters,
  onOffsetChange,
  onReset,
  onSortChange,
}: ActivityResultsProps) {
  const [filtersOpen, setFiltersOpen] = useState(false);

  return (
    <section aria-labelledby="results-heading" className="activity-results" id="activities">
      <div className="results-toolbar">
        <div className="results-leading">
          {/* <div>
            <h1 className="type-heading" id="results-heading">
              {activities.length}{" "}
              {activities.length === 1 ? "activity" : "activities"}
              <span> on this page</span>
            </h1>
            <p>
              Find your next good plan
              {location ? ` around ${location}` : ""}.
            </p>
          </div> */}
          <button
            aria-haspopup="dialog"
            className="filters-trigger ui-button ui-button-secondary"
            onClick={() => setFiltersOpen(true)}
            type="button"
          >
            <SlidersHorizontal aria-hidden="true" size={18} strokeWidth={1.5} />
            Filters
            {activeFilterCount > 0 && (
              <span aria-label={`${activeFilterCount} active filters`} className="filter-count">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        <label className="sort-control">
          <span>Sort by</span>
          <select
            className="ui-select"
            aria-label="Sort activities"
            onChange={(event) => onSortChange(event.target.value as SortOption)}
            value={sort}
          >
            <option value="best-match">Best match</option>
            <option value="newest">Newest</option>
            <option value="upcoming">Upcoming</option>
            <option value="popular">Most popular</option>
          </select>
        </label>
      </div>

      {activities.length > 0 ? (
        <div className="activity-grid">
          {activities.map((activity) => (
            <ActivityCard activity={activity} key={activity.id} />
          ))}
        </div>
      ) : (
        <div className="empty-activities">
          <span aria-hidden="true" className="empty-activities-icon">
            ✳
          </span>
          <h2 className="type-display">No activities found</h2>
          <p>Try changing your search or clearing the filters.</p>
          <button
            className="empty-reset-button ui-button ui-button-secondary"
            onClick={onReset}
            type="button"
          >
            Clear search and filters
          </button>
        </div>
      )}

      {(activities.length > 0 || offset > 0) && (
        <nav aria-label="Activity pages" className="activity-pagination">
          <button
            className="ui-button ui-button-secondary"
            disabled={offset === 0}
            onClick={() => onOffsetChange(Math.max(0, offset - limit))}
            type="button"
          >
            Previous
          </button>
          <span>
            {activities.length > 0
              ? `Showing ${offset + 1}–${offset + activities.length}`
              : "No results on this page"}
          </span>
          <button
            className="ui-button ui-button-secondary"
            disabled={
              activities.length < limit ||
              offset > MAX_EXPLORE_OFFSET - limit
            }
            onClick={() => onOffsetChange(offset + limit)}
            type="button"
          >
            Next
          </button>
        </nav>
      )}

      {filtersOpen && (
        <FiltersDialog
          categories={categories}
          initialFilters={filters}
          onApply={onApplyFilters}
          onClose={() => setFiltersOpen(false)}
        />
      )}
    </section>
  );
}
