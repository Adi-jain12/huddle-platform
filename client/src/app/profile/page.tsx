import type { Metadata } from "next";
import MyProfilePage from "@/components/profile/my-profile-page";

export const metadata: Metadata = {
  title: "My Profile | Huddle",
  description: "View your Huddle profile.",
};

export default function MyProfileRoute() {
  return <MyProfilePage />;
}
