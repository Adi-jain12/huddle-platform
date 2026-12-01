import type { Metadata } from "next";
import ExplorePage from "@/components/explore/explore-page";
import { getMockActivities } from "@/data/mock-activities";

export const metadata: Metadata = {
  title: "Explore activities | Quest",
  description: "Find activities and meet people around you.",
};

export default function ExploreRoute() {
  return <ExplorePage activities={getMockActivities()} />;
}
