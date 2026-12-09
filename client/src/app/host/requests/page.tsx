import type { Metadata } from "next";
import ParticipationRequestsPage from "@/components/host-dashboard/participation-requests-page";

export const metadata: Metadata = {
  title: "Participation Requests | Host Dashboard",
};

export default function HostRequestsRoute() {
  return <ParticipationRequestsPage />;
}
