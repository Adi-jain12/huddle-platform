"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  ClipboardList,
  Menu,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import ProfileMenu from "@/components/explore/profile-menu";
import { useHostAccess } from "./host-access";

const navigation = [
  { label: "My Activities", href: "/host/activities", icon: CalendarDays },
  {
    label: "Participation Requests",
    href: "/host/requests",
    icon: ClipboardList,
  },
];

function DeniedHostAccess({ status }: { status: "SUSPENDED" | "REVOKED" }) {
  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-[var(--color-soft-cream)]">
      <section className="ui-card max-w-lg text-center">
        <p className="eyebrow">HOST ACCESS</p>
        <h1 className="type-display text-3xl mt-2">
          Your host access is {status.toLowerCase()}
        </h1>
        <p className="mt-3 text-[var(--color-secondary-text)]">
          You can still use the regular Huddle experience.
        </p>
        <Link className="ui-button ui-button-primary mt-5" href="/explore">
          <ArrowLeft aria-hidden="true" size={16} />
          Back to Huddle
        </Link>
      </section>
    </main>
  );
}

export default function HostDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const { accessState, error, refetch } = useHostAccess();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (accessState === "error") {
    return (
      <main className="min-h-screen grid place-items-center bg-[var(--color-soft-cream)] p-6">
        <section className="ui-card max-w-lg text-center" role="alert">
          <h1 className="type-heading text-xl">We couldn’t verify host access.</h1>
          <p className="mt-2 text-sm text-[var(--color-secondary-text)]">
            {error?.message ?? "Please check your connection and try again."}
          </p>
          <button
            className="ui-button ui-button-secondary mt-4"
            onClick={() => void refetch()}
            type="button"
          >
            Try again
          </button>
        </section>
      </main>
    );
  }

  if (accessState === "loading" || accessState === "unauthenticated" ||
      accessState === "regular" || accessState === "pending" ||
      accessState === "rejected") {
    return (
      <main className="min-h-screen grid place-items-center bg-[var(--color-soft-cream)]">
        <span aria-label="Loading" className="auth-spinner" role="status" />
      </main>
    );
  }

  if (accessState === "suspended" || accessState === "revoked") {
    return <DeniedHostAccess status={accessState === "suspended" ? "SUSPENDED" : "REVOKED"} />;
  }

  const nav = (
    <nav aria-label="Host dashboard" className="flex flex-col gap-1">
      {navigation.map((item) => {
        const Icon = item.icon;
        const active = pathname.startsWith(item.href);
        return (
          <Link
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
              active
                ? "bg-[var(--color-light-orange)] text-[var(--color-primary-orange)]"
                : "text-[var(--color-secondary-text)] hover:bg-[var(--color-soft-cream)] hover:text-[var(--color-deep-brown)]"
            }`}
            href={item.href}
            key={item.href}
            onClick={() => setMobileOpen(false)}
          >
            <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  const sectionTitle =
    navigation.find((item) => pathname.startsWith(item.href))?.label ??
    (pathname.startsWith("/host/create") ? "Create Activity" : "Host Workspace");

  return (
    <div className="min-h-screen bg-[var(--color-soft-cream)] lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="hidden lg:flex lg:flex-col lg:border-r lg:border-[var(--color-borders)] lg:bg-white lg:p-5">
        <Link className="mb-8 px-3 text-xl font-bold" href="/explore">
          huddle
        </Link>
        {nav}
        <Link
          className="ui-button ui-button-primary mt-5 w-full"
          href="/host/create"
        >
          Create Activity
        </Link>
        <Link
          className="mt-auto flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-[var(--color-secondary-text)] hover:bg-[var(--color-soft-cream)]"
          href="/explore"
        >
          <ArrowLeft aria-hidden="true" size={16} />
          Back to Huddle
        </Link>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[var(--color-borders)] bg-white px-4 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              aria-label="Open host navigation"
              className="grid size-10 place-items-center rounded-lg border border-[var(--color-borders)] lg:hidden"
              onClick={() => setMobileOpen(true)}
              type="button"
            >
              <Menu aria-hidden="true" size={20} />
            </button>
            <h1 className="type-heading text-lg">{sectionTitle}</h1>
          </div>
          <div className="flex items-center gap-3">
            <ProfileMenu />
          </div>
        </header>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              aria-label="Close host navigation"
              className="absolute inset-0 bg-black/30"
              onClick={() => setMobileOpen(false)}
              type="button"
            />
            <aside className="relative h-full w-[280px] bg-white p-5 shadow-xl">
              <div className="mb-6 flex items-center justify-between">
                <Link className="text-xl font-bold" href="/explore">huddle</Link>
                <button
                  aria-label="Close navigation"
                  className="grid size-9 place-items-center rounded-lg"
                  onClick={() => setMobileOpen(false)}
                  type="button"
                >
                  <X aria-hidden="true" size={20} />
                </button>
              </div>
              {nav}
              <Link
                className="ui-button ui-button-primary mt-5 w-full"
                href="/host/create"
                onClick={() => setMobileOpen(false)}
              >
                Create Activity
              </Link>
              <Link
                className="mt-3 flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-[var(--color-secondary-text)] hover:bg-[var(--color-soft-cream)]"
                href="/explore"
                onClick={() => setMobileOpen(false)}
              >
                <ArrowLeft aria-hidden="true" size={16} />
                Back to Huddle
              </Link>
            </aside>
          </div>
        )}

        <main className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
