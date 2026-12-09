import type { Metadata } from "next";
import ActivityCreationForm from "@/components/host-dashboard/activity-creation-form";

export const metadata: Metadata = {
  title: "Create Activity | Host Dashboard",
};

export default function HostCreateRoute() {
  return <ActivityCreationForm />;
}
