"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  buildExploreHref,
  defaultExploreSearchState,
  getActiveExploreFilterCount,
  type ExploreGroupSize,
  type ExploreSearchState,
  type ExploreSort,
} from "@/lib/explore-search";

export type SortOption = ExploreSort;
export type GroupSize = ExploreGroupSize;

export interface SearchCriteria {
  location: string;
  date: string;
  category: string;
}

export interface ActivityFilters {
  location: string;
  categories: string[];
  date: string;
  groupSize: GroupSize;
  onlyAvailable: boolean;
}

export const emptyActivityFilters: ActivityFilters = {
  location: "",
  categories: [],
  date: "",
  groupSize: "any",
  onlyAvailable: false,
};

export function getActivityFilters(state: ExploreSearchState): ActivityFilters {
  return {
    location: state.location,
    categories: [...state.categories],
    date: state.date,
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
    navigate({
      ...state,
      location: criteria.location.trim(),
      categories,
      date: criteria.date,
      offset: 0,
    });
  }

  function applyFilters(filters: ActivityFilters) {
    navigate({
      ...state,
      location: filters.location.trim(),
      categories: [...filters.categories],
      date: filters.date,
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
