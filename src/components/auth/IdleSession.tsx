"use client";

import { useEffect } from "react";

import { getAccessToken } from "@/lib/api";
import { idleTracker } from "@/lib/idle-timeout";

/**
 * IdleSession mounts once (root layout) and arms the inactivity guard whenever
 * an access token is present. It is re-armed after login from the verify page
 * via idleTracker.start(), and stopped on logout.
 */
export function IdleSession() {
  useEffect(() => {
    const hasToken =
      typeof window !== "undefined" && Boolean(getAccessToken());

    if (hasToken) {
      idleTracker.start();
    }

    return () => {
      idleTracker.stop();
    };
  }, []);

  return null;
}
