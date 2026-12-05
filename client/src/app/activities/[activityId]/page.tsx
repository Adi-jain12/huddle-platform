import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ActivityDetailPage from "@/components/activity-detail/activity-detail-page";
import {
  ACTIVITY_BY_ID,
  type ActivityByIdData,
} from "@/lib/graphql/operations/activities";
import { fetchGraphQL } from "@/lib/graphql/server-fetch";

export const metadata: Metadata = {
  title: "Activity details | Huddle",
};

export default async function ActivityRoute({
  params,
}: {
  params: Promise<{ activityId: string }>;
}) {
  const { activityId } = await params;
  const { activity } = await fetchGraphQL<ActivityByIdData>(
    ACTIVITY_BY_ID,
    { id: activityId },
  );
  if (!activity) notFound();

  return <ActivityDetailPage activity={activity} />;
}
