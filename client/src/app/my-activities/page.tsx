import type { Metadata } from "next";
import MyActivitiesPage from "@/components/my-activities/my-activities-page";

export const metadata: Metadata = {
  title: "My Activities | Huddle",
  description: "See your activity requests and approved plans.",
};

export default function MyActivitiesRoute() {
  return <MyActivitiesPage />;
}
