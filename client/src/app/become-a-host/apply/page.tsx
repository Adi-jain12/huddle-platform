import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Become a Host | Huddle",
};

export default function HostApplicationRoute() {
  redirect("/become-a-host");
}
