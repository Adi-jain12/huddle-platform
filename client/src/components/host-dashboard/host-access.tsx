"use client";

import { useQuery } from "@apollo/client/react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  MY_HOST_PROFILE,
  MY_LATEST_HOST_APPLICATION,
} from "@/lib/graphql/operations/host-applications";
import { useAuthContext } from "@/providers/auth-provider";

export type HostAccessState =
  | "loading"
  | "error"
  | "active"
  | "unauthenticated"
  | "regular"
  | "pending"
  | "rejected"
  | "suspended"
  | "revoked";

export function useHostAccess() {
  const router = useRouter();
  const { user, status: authStatus } = useAuthContext();
  const shouldLoadApplication =
    authStatus === "authenticated" && user?.role === "USER";
  const shouldLoadProfile =
    authStatus === "authenticated" && user?.role === "HOST";

  const applicationQuery = useQuery(MY_LATEST_HOST_APPLICATION, {
    skip: !shouldLoadApplication,
  });
  const profileQuery = useQuery(MY_HOST_PROFILE, {
    skip: !shouldLoadProfile,
  });

  let accessState: HostAccessState = "loading";

  if (authStatus === "loading") {
    accessState = "loading";
  } else if (authStatus === "unauthenticated") {
    accessState = "unauthenticated";
  } else if (user?.role === "ADMIN") {
    accessState = "regular";
  } else if (user?.role === "USER") {
    if (applicationQuery.loading) {
      accessState = "loading";
    } else if (applicationQuery.error) {
      accessState = "error";
    } else if (
      applicationQuery.data?.myLatestHostApplication?.status === "PENDING"
    ) {
      accessState = "pending";
    } else if (
      applicationQuery.data?.myLatestHostApplication?.status === "REJECTED"
    ) {
      accessState = "rejected";
    } else {
      accessState = "regular";
    }
  } else if (user?.role === "HOST") {
    if (profileQuery.loading) {
      accessState = "loading";
    } else if (profileQuery.error) {
      accessState = "error";
    } else {
      const hostStatus = profileQuery.data?.myHostProfile?.status;
      if (hostStatus === "ACTIVE") accessState = "active";
      else if (hostStatus === "SUSPENDED") accessState = "suspended";
      else if (hostStatus === "REVOKED") accessState = "revoked";
      else accessState = "regular";
    }
  }

  useEffect(() => {
    if (accessState === "unauthenticated") {
      router.replace(`/login?${new URLSearchParams({ returnTo: "/host" })}`);
    } else if (accessState === "pending") {
      router.replace("/become-a-host");
    } else if (accessState === "rejected") {
      router.replace("/become-a-host");
    } else if (accessState === "regular") {
      router.replace("/explore");
    }
  }, [accessState, router]);

  return {
    accessState,
    application: applicationQuery.data?.myLatestHostApplication,
    error: applicationQuery.error ?? profileQuery.error,
    refetch: shouldLoadProfile ? profileQuery.refetch : applicationQuery.refetch,
  };
}
