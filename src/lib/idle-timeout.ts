// src/lib/idle-timeout.ts
//
// 10-minute inactivity session guard for Mamasure.
// Tracks user activity and logs out after a period of inactivity, clearing
// auth state and returning the user to /login with a return URL.

import { authApi, clearTokens } from "@/lib/api";

type IdleTimeoutConfig = {
  /** Idle duration in milliseconds before logout (default 10 minutes) */
  idleMs?: number;
  /** Warning lead time before logout in milliseconds (default 1 minute) */
  warnMs?: number;
  /** Fired when the warning phase begins */
  onWarning?: () => void;
  /** Fired when logout is triggered */
  onLogout?: () => void;
  /** Fired on each detected user activity */
  onActivity?: () => void;
};

const ACTIVITY_EVENTS = [
  "mousedown",
  "mousemove",
  "keydown",
  "scroll",
  "touchstart",
  "click",
  "wheel",
];

export class IdleTimeoutTracker {
  private timer: ReturnType<typeof setTimeout> | null = null;
  private warnTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly idleMs: number;
  private readonly warnMs: number;
  private readonly onWarning?: () => void;
  private readonly onLogout?: () => void;
  private readonly onActivity?: () => void;
  private lastActivity = Date.now();
  private enabled = false;

  constructor(config: IdleTimeoutConfig = {}) {
    this.idleMs = config.idleMs ?? 10 * 60 * 1000;
    this.warnMs = config.warnMs ?? 60 * 1000;
    this.onWarning = config.onWarning;
    this.onLogout = config.onLogout;
    this.onActivity = config.onActivity;
  }

  start(): void {
    this.enabled = true;
    this.lastActivity = Date.now();
    this.resetTimer();
    this.bindEvents();
  }

  stop(): void {
    this.enabled = false;
    this.clearTimers();
    this.unbindEvents();
  }

  reset(): void {
    this.lastActivity = Date.now();
    this.resetTimer();
  }

  private bindEvents(): void {
    ACTIVITY_EVENTS.forEach((evt) => {
      window.addEventListener(evt, this.handleActivity, { passive: true });
    });
  }

  private unbindEvents(): void {
    ACTIVITY_EVENTS.forEach((evt) => {
      window.removeEventListener(evt, this.handleActivity);
    });
  }

  private handleActivity = (): void => {
    if (!this.enabled) return;
    this.lastActivity = Date.now();
    this.resetTimer();
    this.onActivity?.();
  };

  private resetTimer(): void {
    this.clearTimers();

    this.timer = setTimeout(() => {
      this.triggerLogout();
    }, this.idleMs);

    if (this.warnMs > 0 && this.warnMs < this.idleMs) {
      this.warnTimer = setTimeout(() => {
        this.onWarning?.();
      }, this.idleMs - this.warnMs);
    }
  }

  private clearTimers(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.warnTimer) {
      clearTimeout(this.warnTimer);
      this.warnTimer = null;
    }
  }

  private async triggerLogout(): Promise<void> {
    this.clearTimers();
    this.enabled = false;

    // Revoke the server-side session when a session_id is persisted.
    // (The login flow does not currently persist a session_id, so this is a
    // no-op until the backend returns one; local state is always cleared.)
    try {
      if (typeof window !== "undefined") {
        const sessionId = window.localStorage.getItem("mamasure_session_id");
        if (sessionId) {
          await authApi.logout({ session_id: sessionId });
        }
      }
    } catch {
      // Ignore logout errors — we still clear local state.
    }

    clearTokens();

    try {
      if (typeof window !== "undefined") {
        window.localStorage.removeItem("mamasure_phone");
        window.localStorage.removeItem("mamasure_purpose");
        window.localStorage.removeItem("mamasure_register_data");
        window.localStorage.removeItem("mamasure_login_data");
        window.localStorage.removeItem("mamasure_redirect_to");
      }
    } catch {}

    const redirectTo = encodeURIComponent(
      window.location.pathname + window.location.search,
    );
    window.location.href = `/login?redirectTo=${redirectTo}`;

    this.onLogout?.();
  }

  /** Remaining milliseconds until idle logout. 0 when disabled. */
  getTimeRemaining(): number {
    if (!this.enabled || !this.timer) return 0;
    const elapsed = Date.now() - this.lastActivity;
    return Math.max(0, this.idleMs - elapsed);
  }

  /** True while in the warning phase (between warnMs and idleMs). */
  isWarningPhase(): boolean {
    if (!this.enabled) return false;
    const elapsed = Date.now() - this.lastActivity;
    return elapsed > this.idleMs - this.warnMs && elapsed < this.idleMs;
  }
}

export const idleTracker = new IdleTimeoutTracker();
