import Link from "next/link";
import ProfileMenu from "@/components/explore/profile-menu";
import HostEntryLink from "@/components/host-onboarding/host-entry-link";

export default function ExploreHeader() {
  return (
    <header className="explore-header">
      <Link aria-label="Huddle home" className="explore-brand" href="/explore">
        {/* <HuddleMark /> */}
        <span>huddle</span>
      </Link>

      <div className="explore-header-actions">
        <HostEntryLink />
        <ProfileMenu />
      </div>
    </header>
  );
}
