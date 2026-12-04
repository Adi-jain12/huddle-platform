"use client";

import { CombinedGraphQLErrors } from "@apollo/client/errors";
import { useQuery } from "@apollo/client/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import ExploreHeader from "@/components/explore/explore-header";
import { ME, type MyProfile } from "@/lib/graphql/operations/auth";
import { useAuthContext } from "@/providers/auth-provider";

const roleLabels: Record<MyProfile["role"], string> = {
  USER: "User",
  HOST: "Host",
  ADMIN: "Admin",
};

function isUnauthenticated(error: unknown) {
  return (
    CombinedGraphQLErrors.is(error) &&
    error.errors.some(
      (graphQLError) => graphQLError.extensions?.code === "UNAUTHENTICATED",
    )
  );
}

function getInitials(name: string) {
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();

  return initials || "U";
}

function ProfileLoading({ message }: { message: string }) {
  return (
    <div className="my-activities-state" role="status">
      <span aria-hidden="true" className="auth-spinner" />
      <p>{message}</p>
    </div>
  );
}

function ProfileError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="my-activities-state my-activities-error" role="alert">
      <h2>We couldn’t load your profile.</h2>
      <p>Please check your connection and try again.</p>
      <button
        className="ui-button ui-button-secondary"
        onClick={onRetry}
        type="button"
      >
        Try again
      </button>
    </div>
  );
}

function ProfileDetails({ profile }: { profile: MyProfile }) {
  const profileImage = profile.profileImage?.trim() || null;
  const bio = profile.bio?.trim() || null;
  const location = profile.location?.trim() || null;

  return (
    <section aria-label="Profile information" className="my-profile-card ui-card">
      <div className="my-profile-card-header">
        <div aria-label={`${profile.name}'s profile picture`} className="my-profile-avatar" role="img">
          {profileImage ? (
            <Image
              alt=""
              className="my-profile-avatar-image"
              height={112}
              src={profileImage}
              unoptimized
              width={112}
            />
          ) : (
            <span aria-hidden="true">{getInitials(profile.name)}</span>
          )}
        </div>
        <div className="my-profile-identity">
          <h2 className="type-heading">{profile.name}</h2>
          <p className="my-profile-email">{profile.email}</p>
          <span className="my-profile-role">{roleLabels[profile.role]}</span>
        </div>
        <Link className="ui-button ui-button-secondary my-profile-edit" href="/profile/edit">
          Edit Profile
        </Link>
      </div>

      <div className="my-profile-details">
        <section
          aria-labelledby="my-profile-location-heading"
          className="my-profile-detail"
        >
          <h2 className="type-heading" id="my-profile-location-heading">
            Location
          </h2>
          <p>{location ?? "Location not added yet."}</p>
        </section>

        <section
          aria-labelledby="my-profile-about-heading"
          className="my-profile-detail"
        >
          <h2 className="type-heading" id="my-profile-about-heading">
            About Me
          </h2>
          <p>{bio ?? "No bio added yet."}</p>
        </section>
      </div>
    </section>
  );
}

export default function MyProfilePage() {
  const router = useRouter();
  const { status: authStatus, clearAuthentication } = useAuthContext();
  const { data, loading, error, refetch } = useQuery(ME, {
    skip: authStatus !== "authenticated",
    fetchPolicy: "network-only",
  });

  useEffect(() => {
    if (authStatus === "unauthenticated") {
      const query = new URLSearchParams({ returnTo: "/profile" });
      router.replace(`/login?${query.toString()}`);
    }
  }, [authStatus, router]);

  useEffect(() => {
    if (isUnauthenticated(error)) clearAuthentication();
  }, [clearAuthentication, error]);

  const profile = data?.me;

  return (
    <div className="explore-backdrop explore-page-backdrop">
      <main className="explore-shell explore-page-shell">
        <ExploreHeader />
        <div className="my-profile-content">
          <header className="my-activities-intro">
            <p className="eyebrow">YOUR HUDDLE ACCOUNT</p>
            <h1 className="type-display">My Profile</h1>
            <p>Your profile and account information.</p>
          </header>

          {authStatus === "loading" ? (
            <ProfileLoading message="Checking your account…" />
          ) : authStatus === "unauthenticated" ? (
            <ProfileLoading message="Taking you to sign in…" />
          ) : loading ? (
            <ProfileLoading message="Loading your profile…" />
          ) : error || !profile ? (
            <ProfileError
              onRetry={() => {
                void refetch();
              }}
            />
          ) : (
            <ProfileDetails profile={profile} />
          )}
        </div>
      </main>
    </div>
  );
}
