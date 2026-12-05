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
  const { user } = useAuthContext();

  return (
    <details className="profile-menu">
      <summary aria-label="Open account menu" className="profile-trigger">
        <span className="profile-summary">
          <span className="profile-name">{user?.name ?? "Your account"}</span>
          <span className="profile-caption">
            {user ? "Huddle member" : "Join the community"}
          </span>
        </span>
        <span aria-hidden="true" className="profile-avatar">
          {initials(user?.name)}
        </span>
        <ChevronDown
          aria-hidden="true"
          className="profile-chevron"
          size={16}
          strokeWidth={1.5}
        />
      </summary>
      <div className="profile-popover ui-dropdown-menu">
        {user ? (
          <>
            <p className="profile-popover-label">Signed in as</p>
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
            <strong>Good plans start here.</strong>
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
