"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@apollo/client/react";
import { MY_LATEST_HOST_APPLICATION } from "@/lib/graphql/operations/host-applications";
import { useAuthContext } from "@/providers/auth-provider";

export default function HostEntryLink() {
  const pathname = usePathname();
  const { user, status } = useAuthContext();

  const { data } = useQuery(MY_LATEST_HOST_APPLICATION, {
    skip: status !== "authenticated" || user?.role !== "USER",
    fetchPolicy: "network-only",
  });

  if (user?.role === "ADMIN") return null;

  const isHostPage =
    pathname === "/host" ||
    pathname.startsWith("/host/") ||
    pathname === "/become-a-host" ||
    pathname.startsWith("/become-a-host/");

  const applicationStatus = data?.myLatestHostApplication?.status;

  const label = isHostPage
    ? "Switch to exploring"
    : user?.role === "HOST" || applicationStatus === "APPROVED"
      ? "Switch to hosting"
      : applicationStatus === "PENDING" || applicationStatus === "REJECTED"
        ? "Switch to hosting"
        : "Host a Huddle";

  return (
    <Link
      className="explore-host-link"
      href={isHostPage ? "/explore" : "/become-a-host"}
    >
      {label}
    </Link>
  );
}