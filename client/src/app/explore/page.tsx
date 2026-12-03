import type { Metadata } from "next";
import ExplorePage from "@/components/explore/explore-page";
import {
  parseExploreSearchParams,
  type ExplorePageSearchParams,
} from "@/lib/explore-search";
import {
  ACTIVITY_CATEGORIES,
  ACTIVITIES,
  type ActivitiesInput,
  type ActivityCategoriesData,
  type ActivitiesData,
} from "@/lib/graphql/operations/activities";
import { fetchGraphQL } from "@/lib/graphql/server-fetch";

export const metadata: Metadata = {
  title: "Explore activities | Huddle",
  description: "Find activities and meet people around you.",
};

export default async function ExploreRoute({
  searchParams,
}: {
  searchParams: Promise<ExplorePageSearchParams>;
}) {
  const params = await searchParams;
  const state = parseExploreSearchParams(params);

  const input: ActivitiesInput = {
    ...(state.categories.length > 0
      ? { categorySlugs: state.categories }
      : {}),
    ...(state.location ? { location: state.location } : {}),
    ...(state.date === "today" || state.date === "weekend"
      ? { date: state.date }
      : {}),
    ...(state.startDate ? { startDate: state.startDate } : {}),
    ...(state.endDate ? { endDate: state.endDate } : {}),
    ...(state.groupSize !== "any" ? { groupSize: state.groupSize } : {}),
    ...(state.available ? { available: true } : {}),
    sort: state.sort,
    limit: state.limit,
    offset: state.offset,
  };

  const [activitiesData, categoriesData] = await Promise.all([
    fetchGraphQL<ActivitiesData>(ACTIVITIES, { input }),
    fetchGraphQL<ActivityCategoriesData>(ACTIVITY_CATEGORIES),
  ]);

  return (
    <ExplorePage
      activities={activitiesData.activities}
      categories={categoriesData.activityCategories}
      state={state}
    />
  );
}
