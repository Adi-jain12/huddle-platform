"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  ChevronDown,
  ClipboardList,
  LogOut,
  UserRound,
  Settings,
} from "lucide-react";
import { useApolloClient, useQuery } from "@apollo/client/react";
import { logoutSession } from "@/lib/apollo/refresh-session";
import { MY_LATEST_HOST_APPLICATION } from "@/lib/graphql/operations/host-applications";
import { notifyError, notifySuccess } from "@/lib/notifications";
import { useAuthContext } from "@/providers/auth-provider";
import { usePathname } from "next/navigation";

function initials(name: string | undefined) {
  if (!name) return "H";
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export default function ProfileMenu() {
  const { user, status, isRestoring, clearAuthentication } = useAuthContext();
  const apolloClient = useApolloClient();
  const router = useRouter();
  const pathname = usePathname();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { data: hostApplicationData } = useQuery(
    MY_LATEST_HOST_APPLICATION,
    {
      skip: status !== "authenticated" || user?.role !== "USER",
      fetchPolicy: "network-only",
    },
  );
  const profileImage = user?.profileImage?.trim() || null;
  const isHostPage =
  pathname === "/host" ||
  pathname.startsWith("/host/") ||
  pathname === "/become-a-host" ||
  pathname.startsWith("/become-a-host/");
  async function handleLogout() {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    const logoutRequest = logoutSession();
    clearAuthentication();

    try {
      await logoutRequest;
      notifySuccess("You’ve been signed out.");
    } catch (error) {
      notifyError(
        error,
        "You were signed out on this device, but we couldn’t end your server session.",
      );
    }

    try {
      await apolloClient.clearStore();
    } catch (error) {
      console.error("Apollo cache could not be cleared after logout.", error);
    }

    router.replace("/explore");
  }

  return (
    <details aria-busy={isRestoring} className="profile-menu">
      <summary
        aria-disabled={isRestoring}
        aria-label="Open account menu"
        className="profile-trigger"
        onClick={(event) => {
          if (isRestoring) event.preventDefault();
        }}
      >
        <span aria-hidden="true" className="explore-profile-avatar">
          {isRestoring ? (
            <span className="auth-spinner" />
          ) : profileImage ? (
            <Image
              alt="profile-image"
              // className="my-profile-avatar-image"
              height={38}
              src={profileImage}
              unoptimized
              width={38}
            />
          ) : (
            initials(user?.name)
          )}
        </span>
        <ChevronDown
          aria-hidden="true"
          className="profile-chevron"
          size={16}
          strokeWidth={1.5}
        />
      </summary>
      <div hidden={isRestoring} className="profile-popover ui-dropdown-menu">
        {user ? (
          <>
            <Link
              className="profile-menu-link"
              href="/profile"
              onClick={(event) => {
                const menu = event.currentTarget.closest("details");
                if (menu) menu.open = false;
              }}
            >
              <UserRound aria-hidden="true" size={16} />
              Profile
            </Link>
            <Link
              className="profile-menu-link"
              href="/my-activities"
              onClick={(event) => {
                const menu = event.currentTarget.closest("details");
                if (menu) menu.open = false;
              }}
            >
              <CalendarDays aria-hidden="true" size={16} />
              My Activities
            </Link>
            <Link
              className="profile-menu-link"
              href="/settings"
              onClick={(event) => {
                const menu = event.currentTarget.closest("details");
                if (menu) menu.open = false;
              }}
            >
              <Settings aria-hidden="true" size={16} />
              Account Settings
            </Link>
            {user.role !== "ADMIN" && (
  <Link
    className="profile-menu-link"
    href={
      isHostPage
        ? "/explore"
        : user.role === "HOST"
          ? "/host"
          : "/become-a-host"
    }
    onClick={(event) => {
      const menu = event.currentTarget.closest("details");
      if (menu) menu.open = false;
    }}
  >
    <ClipboardList aria-hidden="true" size={16} />
    {isHostPage
      ? "Switch to exploring"
      : user.role === "HOST"
        ? "Host Dashboard"
        : "Switch to hosting"}
  </Link>
)}
            <button
              className="profile-menu-link profile-logout"
              disabled={isLoggingOut}
              onClick={(event) => {
                const menu = event.currentTarget.closest("details");
                if (menu) menu.open = false;
                void handleLogout();
              }}
              type="button"
            >
              <LogOut aria-hidden="true" size={16} />
              Logout
            </button>
          </>
        ) : (
          <>
            <p>Sign in or create an account.</p>
            <Link
              className="profile-action ui-button ui-button-primary ui-button-standard"
              href="/login"
            >
              Sign in
            </Link>
          </>
        )}
      </div>
    </details>
  );
}
