import type { Metadata } from "next";
import HostedActivitiesPage from "@/components/host-dashboard/hosted-activities-page";

export const metadata: Metadata = {
  title: "My Activities | Host Dashboard",
};

export default function HostActivitiesRoute() {
  return <HostedActivitiesPage />;
}
