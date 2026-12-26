// src/lib/api/errors.ts

import type { ApiError } from "./types";

export class MamaSureError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields?: Record<string, string | string[]>;
  readonly retryAfter?: number;

  constructor(error: ApiError) {
    super(error.message);

    this.name = "MamaSureError";
    this.status = error.status ?? 0;
    this.code = error.code ?? "UNKNOWN";
    this.fields = error.fields;
    this.retryAfter = error.retryAfter;
  }
}

export interface ErrorCopy {
  title: string;
  message: string;
  action?: string;
}

export const ERROR_COPY: Record<string, ErrorCopy> = {
  INVALID_CODE: {
    title: "Code didn't match",
    message: "That code didn't match. Please check it and try again.",
    action: "Resend code",
  },

  INVALID_PHONE: {
    title: "Invalid phone number",
    message: "Use a Safaricom or Airtel number, like 0712 345 678.",
  },

  PASSWORD_TOO_SHORT: {
    title: "Password too short",
    message: "Use at least 8 characters.",
  },

  TARGET_AFTER_EDD: {
    title: "Target date is after delivery",
    message:
      "Your target date is after your expected delivery date. Savings need to be ready before birth.",
    action: "Use suggested date",
  },

  TARGET_TOO_CLOSE_TO_EDD: {
    title: "Target date too close to delivery",
    message:
      "Aim to finish at least 2 weeks before your expected delivery date.",
    action: "Use suggested date",
  },

  TARGET_IN_PAST: {
    title: "Choose a future date",
    message: "Pick a target date at least a week from today.",
    action: "Use suggested date",
  },

  STK_TIMEOUT: {
    title: "Request timed out",
    message:
      "We didn't get a prompt through. Check your network or SIM toolkit, then try again.",
    action: "Try again",
  },

  PAYMENT_CANCELLED: {
    title: "Payment cancelled",
    message:
      "No money was taken. You can try again whenever you're ready.",
    action: "Try again",
  },

  PAYMENT_FAILED: {
    title: "Payment failed",
    message: "Your contribution didn't go through. Please try again.",
    action: "Try again",
  },

  RATE_LIMITED: {
    title: "Too many attempts",
    message: "Wait a moment, then try again.",
  },

  OFFLINE: {
    title: "You appear to be offline",
    message: "Check your mobile data or Wi-Fi, then try again.",
  },

  ACCOUNT_EXISTS: {
    title: "Account already exists",
    message:
      "An account with these details already exists. Log in instead.",
    action: "Log in",
  },

  SESSION_EXPIRED: {
    title: "Please log in again",
    message: "Your session has expired. Log in to continue.",
    action: "Log in",
  },

  DEFAULT: {
    title: "Something went wrong",
    message: "Please try again shortly.",
    action: "Try again",
  },
};

type ErrorLike = {
  message?: unknown;
  status?: unknown;
  statusCode?: unknown;
  code?: unknown;
  retryAfter?: unknown;
};

function isErrorLike(value: unknown): value is ErrorLike {
  return typeof value === "object" && value !== null;
}

export function copyForError(error: unknown): ErrorCopy {
  if (
    typeof navigator !== "undefined" &&
    !navigator.onLine
  ) {
    return ERROR_COPY.OFFLINE;
  }

  if (!isErrorLike(error)) {
    return ERROR_COPY.DEFAULT;
  }

  const status =
    typeof error.status === "number"
      ? error.status
      : typeof error.statusCode === "number"
        ? error.statusCode
        : undefined;

  const code =
    typeof error.code === "string"
      ? error.code.toUpperCase()
      : "";

  if (code && ERROR_COPY[code]) {
    return ERROR_COPY[code];
  }

  if (status === 429) {
    return ERROR_COPY.RATE_LIMITED;
  }

  if (status === 401 || status === 403) {
    return ERROR_COPY.SESSION_EXPIRED;
  }

  if (status !== undefined && status >= 500) {
    return ERROR_COPY.DEFAULT;
  }

  if (error instanceof TypeError) {
    return ERROR_COPY.OFFLINE;
  }

  if (
    typeof error.message === "string" &&
    error.message.trim()
  ) {
    return {
      title: "Unable to complete request",
      message: error.message,
      action: "Try again",
    };
  }

  return ERROR_COPY.DEFAULT;
}