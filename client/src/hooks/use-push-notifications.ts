"use client";

import { useCallback, useEffect, useState } from "react";
import { useMutation } from "@apollo/client/react";
import {
  REMOVE_PUSH_SUBSCRIPTION,
  SAVE_PUSH_SUBSCRIPTION,
} from "@/lib/graphql/operations/push-subscriptions";

type PushState = "unsupported" | "loading" | "enabled" | "disabled" | "denied";

function decodeVapidKey(value: string) {
  const padding = "=".repeat((4 - (value.length % 4)) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  return Uint8Array.from(raw, (character) => character.charCodeAt(0));
}

export function usePushNotifications() {
  const [state, setState] = useState<PushState>("loading");
  const [error, setError] = useState<string | null>(null);
  const [saveSubscription] = useMutation(SAVE_PUSH_SUBSCRIPTION);
  const [removeSubscription] = useMutation(REMOVE_PUSH_SUBSCRIPTION);
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

  const isSupported = typeof window !== "undefined"
    && "serviceWorker" in navigator
    && "PushManager" in window
    && "Notification" in window;

  useEffect(() => {
    let active = true;
    async function load() {
      if (!isSupported) {
        if (active) setState("unsupported");
        return;
      }
      try {
        const registration = await navigator.serviceWorker.register("/sw.js");
        const subscription = await registration.pushManager.getSubscription();
        if (active) {
          setState(subscription ? "enabled" : Notification.permission === "denied" ? "denied" : "disabled");
        }
      } catch {
        if (active) {
          setState("disabled");
          setError("Browser notifications could not be initialized.");
        }
      }
    }
    void load();
    return () => { active = false; };
  }, [isSupported]);

  const enable = useCallback(async () => {
    setError(null);
    if (!isSupported) {
      setState("unsupported");
      return;
    }
    if (!publicKey) {
      setError("Browser push is not configured yet. Please try again later.");
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setState(permission === "denied" ? "denied" : "disabled");
        return;
      }

      const registration = await navigator.serviceWorker.register("/sw.js");
      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: decodeVapidKey(publicKey),
        });
      }

      const json = subscription.toJSON();
      if (!json.endpoint || !json.keys?.p256dh || !json.keys.auth) {
        throw new Error("The browser returned an incomplete push subscription.");
      }

      await saveSubscription({
        variables: {
          input: {
            endpoint: json.endpoint,
            p256dh: json.keys.p256dh,
            auth: json.keys.auth,
            expirationTime: json.expirationTime ? new Date(json.expirationTime).toISOString() : null,
            userAgent: navigator.userAgent,
          },
        },
      });
      setState("enabled");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not enable browser notifications.");
    }
  }, [isSupported, publicKey, saveSubscription]);

  const disable = useCallback(async () => {
    setError(null);
    try {
      const registration = await navigator.serviceWorker.getRegistration("/");
      const subscription = await registration?.pushManager.getSubscription();
      if (subscription) {
        await removeSubscription({ variables: { endpoint: subscription.endpoint } });
        await subscription.unsubscribe();
      }
      setState("disabled");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not disable browser notifications.");
    }
  }, [removeSubscription]);

  return { state, error, enable, disable };
}
