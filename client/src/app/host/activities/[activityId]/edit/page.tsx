import type { Metadata } from "next";
import ActivityCreationForm from "@/components/host-dashboard/activity-creation-form";

export const metadata: Metadata = {
  title: "Edit Activity | Host Dashboard",
};

export default async function HostActivityEditRoute({
  params,
}: {
  params: Promise<{ activityId: string }>;
}) {
  const { activityId } = await params;
  return <ActivityCreationForm activityId={activityId} />;
}
