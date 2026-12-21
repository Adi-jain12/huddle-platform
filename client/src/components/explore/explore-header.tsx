import Link from "next/link";
import ProfileMenu from "@/components/explore/profile-menu";
import HostEntryLink from "@/components/host-onboarding/host-entry-link";
import Image from 'next/image';

export default function ExploreHeader() {
  return (
    <header className="explore-header">
      <Link aria-label="Huddle home" className="explore-brand" href="/explore">
        {/* <HuddleMark /> */}

        <Image
          alt=""
          aria-hidden="true"
          className="explore-brand-mark"
          height={30}
          src="/images/huddle-logo.png"
          width={30}
        />
        <span>huddle</span>
      </Link>

      <div className="explore-header-actions">
        <HostEntryLink />
        <ProfileMenu />
      </div>
    </header>
  );
}
