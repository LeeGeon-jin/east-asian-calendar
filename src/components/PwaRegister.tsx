"use client";

import { useEffect } from "react";
import { isAndroidNative } from "@/lib/native/platform";

/**
 * Registers the web service worker so language entry paths and manifests
 * stay available offline. Skipped inside the Capacitor Android shell.
 */
export function PwaRegister() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;
    if (isAndroidNative()) return;
    void navigator.serviceWorker.register("/sw.js").catch(() => {
      // Ignore registration failures (unsupported origin, private mode, etc.).
    });
  }, []);
  return null;
}
