"use client";

import ExploreHeader from "@/components/explore/explore-header";
import Link from 'next/dist/client/link';

export default function NotificationSettingsPage() {

  return (
    <div className="explore-backdrop explore-page-backdrop">
      <main className="explore-shell explore-page-shell">
        <ExploreHeader />
        <div className="my-profile-content">
          <header className="my-activities-intro">
            <h1 className="type-display">Account settings</h1>
          </header>

          <section className="ui-card push-settings-card" aria-labelledby="push-settings-heading">
            <div>
                {/* <button className="ui-button ui-button-secondary" type="button"> */}
                  <Link className="ui-button ui-button-secondary" href="/settings/notifications"> Notifications </Link>
                {/* </button> */}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
