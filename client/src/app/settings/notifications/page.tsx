"use client";

import ExploreHeader from "@/components/explore/explore-header";
import { usePushNotifications } from "@/hooks/use-push-notifications";

export default function NotificationSettingsPage() {
  const { state, error, enable, disable } = usePushNotifications();

  return (
    <div className="explore-backdrop explore-page-backdrop">
      <main className="explore-shell explore-page-shell">
        <ExploreHeader />
        <div className="my-profile-content">
          <header className="my-activities-intro">
            <h1 className="type-display">Notification settings</h1>
          </header>

          <section className="ui-card push-settings-card" aria-labelledby="push-settings-heading">
            <div className="flex flex-col gap-2 mb-4">
              <h2 className="type-heading" id="push-settings-heading">Browser notifications</h2>
              <p>Manage browser notifications to stay updated on activity requests and important updates.</p>
              {state === "unsupported" && <p role="status">This browser does not support push notifications.</p>}
              {state === "denied" && <p role="status">Notifications are blocked in your browser settings. Change the site permission in your browser to enable them.</p>}
              {error && <p className="push-settings-error" role="alert">{error}</p>}
            </div>
            {state === "enabled" ? (
              <button className="ui-button ui-button-secondary" onClick={() => void disable()} type="button">Disable on this browser</button>
            ) : (
              <button className="ui-button ui-button-primary" disabled={state === "unsupported" || state === "loading" || state === "denied"} onClick={() => void enable()} type="button">
                {state === "loading" ? "Checking…" : "Enable browser notifications"}
              </button>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
