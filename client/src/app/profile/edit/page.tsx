import type { Metadata } from "next";
import EditProfilePage from "@/components/profile/edit-profile-page";

export const metadata: Metadata = {
  title: "Edit Profile | Huddle",
  description: "Update your Huddle profile.",
};

export default function EditProfileRoute() {
  return <EditProfilePage />;
}
