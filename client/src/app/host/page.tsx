import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "My Activities | Host Workspace",
};

export default function HostWorkspaceRoute() {
  redirect("/host/activities");
}
