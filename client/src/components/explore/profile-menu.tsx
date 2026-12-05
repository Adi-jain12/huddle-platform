"use client";

import Link from "next/link";
import { ChevronDown } from "lucide-react";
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
  const { user, isRestoring } = useAuthContext();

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
            <strong>{user.name}</strong>
            <span className="profile-email">{user.email}</span>
            <span className="profile-role">{user.role.toLowerCase()}</span>
            <Link
              className="profile-menu-link"
              href="/profile"
              onClick={(event) => {
                const menu = event.currentTarget.closest("details");
                if (menu) menu.open = false;
              }}
            >
              My Profile
            </Link>
            <Link
              className="profile-menu-link"
              href="/my-activities"
              onClick={(event) => {
                const menu = event.currentTarget.closest("details");
                if (menu) menu.open = false;
              }}
            >
              My Activities
            </Link>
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
