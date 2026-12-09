"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import ProfileMenu from "@/components/explore/profile-menu";
import { useHostAccess } from "./host-access";

const navigation = [
  { label: "My Activities", href: "/host/activities" },
  {
    label: "Participation Requests",
    href: "/host/requests",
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

  const activeHref = pathname.startsWith("/host/requests")
    ? "/host/requests"
    : "/host/activities";

  return (
    <div className="min-h-screen bg-[var(--color-soft-cream)]">
      <header className="sticky top-0 z-20 border-b border-[var(--color-borders)] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link className="text-xl font-bold" href="/explore">
            huddle
          </Link>
          <ProfileMenu />
        </div>
      </header>

      <div className="border-b border-[var(--color-borders)] px-4 py-3">
        <nav
          aria-label="Host workspace"
          className="mx-auto flex w-fit max-w-full items-center gap-1 rounded-full border border-[var(--color-borders)] bg-white p-1"
        >
          {navigation.map((item) => {
            const active = activeHref === item.href;
            return (
              <Link
                aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold transition-colors sm:px-4 ${
                  active
                    ? "bg-[var(--color-light-orange)] text-[var(--color-primary-orange)] shadow-sm"
                    : "text-[var(--color-secondary-text)] hover:bg-[var(--color-soft-cream)] hover:text-[var(--color-deep-brown)]"
                }`}
                href={item.href}
                key={item.href}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <main className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}
