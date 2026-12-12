"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  ChevronDown,
  ClipboardList,
  LogOut,
  UserRound,
} from "lucide-react";
import { useApolloClient, useQuery } from "@apollo/client/react";
import { logoutSession } from "@/lib/apollo/refresh-session";
import { MY_LATEST_HOST_APPLICATION } from "@/lib/graphql/operations/host-applications";
import { notifyError, notifySuccess } from "@/lib/notifications";
import { useAuthContext } from "@/providers/auth-provider";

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
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { data: hostApplicationData } = useQuery(
    MY_LATEST_HOST_APPLICATION,
    {
      skip: status !== "authenticated" || user?.role !== "USER",
      fetchPolicy: "network-only",
    },
  );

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
        <span className="profile-summary">
          <span className="profile-name">{user?.name ?? "Your account"}</span>
          <span aria-hidden={isRestoring} className="profile-caption">
            {isRestoring
              ? "\u00a0"
              : user
                ? "Huddle member"
                : "Join the community"}
          </span>
        </span>
        <span aria-hidden="true" className="profile-avatar">
          {isRestoring ? (
            <span className="auth-spinner" />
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
            {user.role !== "ADMIN" && (
              <Link
                className="profile-menu-link"
                href={user.role === "HOST" ? "/host" : "/become-a-host"}
                onClick={(event) => {
                  const menu = event.currentTarget.closest("details");
                  if (menu) menu.open = false;
                }}
              >
                <ClipboardList aria-hidden="true" size={16} />
                {user.role === "HOST"
                  ? "Host Dashboard"
                  : hostApplicationData?.myLatestHostApplication?.status ===
                      "PENDING"
                    ? "Application pending"
                    : hostApplicationData?.myLatestHostApplication?.status ===
                        "REJECTED"
                      ? "Reapply to host"
                      : hostApplicationData?.myLatestHostApplication?.status ===
                          "APPROVED"
                        ? "Host status"
                        : "Host application"}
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
            <p>Sign in or create an account to meet your people.</p>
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
