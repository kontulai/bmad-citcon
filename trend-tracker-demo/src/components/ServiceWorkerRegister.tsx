"use client";

import { useEffect } from "react";

// Registers the service worker once on the client, enabling PWA installability.
export function ServiceWorkerRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Registration failures are non-fatal (e.g. unsupported browser).
      });
    }
  }, []);
  return null;
}
