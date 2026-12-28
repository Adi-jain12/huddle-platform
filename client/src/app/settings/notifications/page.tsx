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
            <p>Choose whether Huddle can send notifications to this browser.</p>
          </header>

          <section className="ui-card push-settings-card" aria-labelledby="push-settings-heading">
            <div>
              <h2 className="type-heading" id="push-settings-heading">Browser notifications</h2>
              <p>Get notified about activity requests and updates, even when Huddle isn’t open in a tab.</p>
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
