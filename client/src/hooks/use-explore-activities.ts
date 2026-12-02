"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  buildExploreHref,
  defaultExploreSearchState,
  getActiveExploreFilterCount,
  type ExploreDateFilter,
  type ExploreGroupSize,
  type ExploreSearchState,
  type ExploreSort,
} from "@/lib/explore-search";

export type SearchDate = ExploreDateFilter;
export type SortOption = ExploreSort;
export type GroupSize = ExploreGroupSize;

export interface SearchCriteria {
  location: string;
  date: SearchDate;
  category: string;
}

export interface ActivityFilters {
  location: string;
  categories: string[];
  date: SearchDate;
  startDate: string;
  endDate: string;
  groupSize: GroupSize;
  onlyAvailable: boolean;
}

export const emptyActivityFilters: ActivityFilters = {
  location: "",
  categories: [],
  date: "any",
  startDate: "",
  endDate: "",
  groupSize: "any",
  onlyAvailable: false,
};

export function getActivityFilters(state: ExploreSearchState): ActivityFilters {
  return {
    location: state.location,
    categories: [...state.categories],
    date: state.date,
    startDate: state.startDate,
    endDate: state.endDate,
    groupSize: state.groupSize,
    onlyAvailable: state.available,
  };
}

export function getSearchCriteria(state: ExploreSearchState): SearchCriteria {
  return {
    location: state.location,
    date: state.date,
    category:
      state.categories.length > 1
        ? "multiple"
        : state.categories[0] ?? "all",
  };
}

export function useExploreActivities(state: ExploreSearchState) {
  const router = useRouter();
  const pathname = usePathname();

  function navigate(nextState: ExploreSearchState) {
    router.push(buildExploreHref(pathname, nextState));
  }

  function applySearch(criteria: SearchCriteria) {
    const categories =
      criteria.category === "multiple"
        ? state.categories
        : criteria.category === "all"
          ? []
          : [criteria.category];
    const keepCustomRange = criteria.date === "custom";

    navigate({
      ...state,
      location: criteria.location.trim(),
      categories,
      date: criteria.date,
      startDate: keepCustomRange ? state.startDate : "",
      endDate: keepCustomRange ? state.endDate : "",
      offset: 0,
    });
  }

  function applyFilters(filters: ActivityFilters) {
    navigate({
      ...state,
      location: filters.location.trim(),
      categories: [...filters.categories],
      date: filters.date,
      startDate: filters.startDate,
      endDate: filters.endDate,
      groupSize: filters.groupSize,
      available: filters.onlyAvailable,
      offset: 0,
    });
  }

  function setSort(sort: SortOption) {
    navigate({ ...state, sort, offset: 0 });
  }

  function setOffset(offset: number) {
    navigate({ ...state, offset });
  }

  function resetSearchAndFilters() {
    navigate({
      ...defaultExploreSearchState,
      categories: [],
    });
  }

  return {
    applySearch,
    applyFilters,
    setSort,
    setOffset,
    resetSearchAndFilters,
    activeFilterCount: getActiveExploreFilterCount(state),
  };
}
