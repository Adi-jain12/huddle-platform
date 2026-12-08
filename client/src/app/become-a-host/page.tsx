import type { Metadata } from "next";
import HostApplicationPage from "@/components/host-onboarding/host-onboarding-page";

export const metadata: Metadata = {
  title: "Become a Host | Huddle",
  description: "Bring people together by hosting activities on Huddle.",
};

export default function BecomeAHostRoute() {
  return <HostApplicationPage />;
}
