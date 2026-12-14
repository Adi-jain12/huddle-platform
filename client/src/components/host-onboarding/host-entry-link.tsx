"use client";

import Link from "next/link";
import { useQuery } from "@apollo/client/react";
import { MY_LATEST_HOST_APPLICATION } from "@/lib/graphql/operations/host-applications";
import { useAuthContext } from "@/providers/auth-provider";

export default function HostEntryLink() {
  const { user, status } = useAuthContext();
  const { data } = useQuery(MY_LATEST_HOST_APPLICATION, {
    skip: status !== "authenticated" || user?.role !== "USER",
    fetchPolicy: "network-only",
  });

  if (user?.role === "ADMIN") return null;

  const applicationStatus = data?.myLatestHostApplication?.status;
  const label =
    user?.role === "HOST" || applicationStatus === "APPROVED"
      ? "Host access"
      : applicationStatus === "PENDING"
        ? "Application pending"
        : applicationStatus === "REJECTED"
          ? "Reapply to host"
          : "Host a Huddle";
  return (
    <Link className="explore-host-link" href="/become-a-host">
      {label}
    </Link>
  );
}
