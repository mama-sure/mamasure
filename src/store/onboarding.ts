
"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Stage, Frequency } from "@/domain";
import type { ContributionStatus } from "@/lib/api";

export type OnboardingStep =
  | "stage"
  | "timeline"
  | "needs"
  | "welcome"
  | "trimester"
  | "edd"
  | "cover"
  | "hospital"
  | "goal"
  | "strategy"
  | "frequency"
  | "target-date"
  | "review"
  | "protect"
  | "pay"
  | "done";

export interface OnboardingDraft {
  stage: Stage | null;
  timelineMonths: string | null;
  needs: string[];
  trimester: number | null;
  edd: string | null;
  healthCover: "YES" | "NO" | "NOT_SURE" | null;
  facilityId: string | null;
  goal: string | null;
  strategy: "CONTRIBUTION_BASED" | "GOAL_BASED" | null;
  contribution: number | null;
  frequency: Frequency | null;
  customIntervalDays: number;
  targetDate: string | null;
  keyFactsAccepted: boolean;
  underwriterId: string | null;
  amount: number | null;
  msisdn: string | null;
  editing: boolean;

  // Plan lifecycle and recovery
  planId: string | null;
  planIdempotencyKey: string | null;
  planRequestSnapshot: string | null;

  // Health cover enrolment
  coverEnrolmentId: string | null;
  coverDecision: "ENROLLED" | "SKIPPED" | null;

  // Contribution and payment lifecycle
  contributionId: string | null;
  paymentStatus: ContributionStatus | null;
  paymentIdempotencyKey: string | null;
}

const STORAGE_KEY = "ms_onboarding_draft_v1";

const EMPTY_DRAFT: OnboardingDraft = {
  stage: null,
  timelineMonths: null,
  needs: [],
  trimester: null,
  edd: null,
  healthCover: null,
  facilityId: null,
  goal: null,
  strategy: null,
  contribution: null,
  frequency: null,
  customIntervalDays: 14,
  targetDate: null,
  keyFactsAccepted: false,
  underwriterId: null,
  amount: null,
  msisdn: null,
  editing: false,

  // Plan lifecycle and recovery
  planId: null,
  planIdempotencyKey: null,
  planRequestSnapshot: null,

  // Health cover enrolment
  coverEnrolmentId: null,
  coverDecision: null,

  // Contribution and payment lifecycle
  contributionId: null,
  paymentStatus: null,
  paymentIdempotencyKey: null,
};

let draft: OnboardingDraft = EMPTY_DRAFT;
let hasLoaded = false;

const listeners = new Set<() => void>();

function load(): OnboardingDraft {
  if (typeof window === "undefined") {
    return EMPTY_DRAFT;
  }

  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return EMPTY_DRAFT;
    }

    const parsed: unknown = JSON.parse(raw);

    if (
      !parsed ||
      typeof parsed !== "object" ||
      Array.isArray(parsed)
    ) {
      return EMPTY_DRAFT;
    }

    const saved = parsed as Partial<OnboardingDraft>;

    return {
      ...EMPTY_DRAFT,
      ...saved,
      needs: Array.isArray(saved.needs) ? saved.needs : [],
    };
  } catch {
    return EMPTY_DRAFT;
  }
}

function save() {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(draft),
    );
  } catch (error) {
    console.error("Unable to save onboarding draft:", error);
  }
}

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  if (!hasLoaded) {
    draft = load();
    hasLoaded = true;
  }

  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return draft;
}

function getServerSnapshot() {
  return EMPTY_DRAFT;
}

function updateDraft(patch: Partial<OnboardingDraft>) {
  draft = {
    ...draft,
    ...patch,
  };

  save();
  notify();
}

function hasCompletedCoverDecision(snapshot: OnboardingDraft) {
  if (snapshot.coverDecision === "SKIPPED") {
    return true;
  }

  return (
    snapshot.coverDecision === "ENROLLED" &&
    typeof snapshot.coverEnrolmentId === "string" &&
    snapshot.coverEnrolmentId.trim().length > 0
  );
}

function hasConfirmedPayment(snapshot: OnboardingDraft) {
  return (
    typeof snapshot.contributionId === "string" &&
    snapshot.contributionId.trim().length > 0 &&
    snapshot.paymentStatus === "success"
  );
}

export function useOnboardingDraft() {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const set = useCallback(
    (patch: Partial<OnboardingDraft>) => {
      updateDraft(patch);
    },
    [],
  );

  const isComplete = useCallback(
    (step: OnboardingStep): boolean => {
      const s = snapshot;

      switch (step) {
        case "stage":
          return s.stage !== null;

        case "timeline":
          return (
            s.stage !== "preparing" ||
            s.timelineMonths !== null
          );

        case "needs":
          return (
            s.stage !== "preparing" &&
            s.stage !== "after"
          )
            ? true
            : s.needs.length > 0;

        case "welcome":
          return true;

        case "trimester":
          return (
            s.stage !== "pregnant" ||
            s.trimester !== null
          );

        case "edd":
          return (
            s.stage !== "pregnant" ||
            s.edd !== null
          );

        case "cover":
          return s.healthCover !== null;

        // Hospital selection is currently optional.
        case "hospital":
          return true;

        case "goal":
          return (
            s.stage !== "after" ||
            s.goal !== null
          );

        case "strategy":
          return s.strategy !== null;

        case "frequency":
          return (
            s.strategy !== "CONTRIBUTION_BASED" ||
            (
              s.frequency !== null &&
              (s.contribution ?? 0) > 0
            )
          );

        // Target date is optional. The user can choose
        // to decide later and continue without one.
        case "target-date":
          return true;

        case "review":
          return (
            typeof s.planId === "string" &&
            s.planId.trim().length > 0
          );

        case "protect":
          return (
            typeof s.planId === "string" &&
            s.planId.trim().length > 0 &&
            hasCompletedCoverDecision(s)
          );

        case "pay":
        case "done":
          return hasConfirmedPayment(s);

        default:
          return false;
      }
    },
    [snapshot],
  );

  const getFirstIncompleteStep = useCallback(
    (): OnboardingStep => {
      const s = snapshot;

      if (s.stage === null) {
        return "stage";
      }

      if (s.stage === "preparing") {
        if (s.timelineMonths === null) {
          return "timeline";
        }

        if (s.needs.length === 0) {
          return "needs";
        }
      }

      if (s.stage === "pregnant") {
        if (s.trimester === null) {
          return "trimester";
        }

        if (s.edd === null) {
          return "edd";
        }
      }

      if (s.stage === "after") {
        if (s.goal === null) {
          return "goal";
        }

        if (s.needs.length === 0) {
          return "needs";
        }
      }

      if (s.healthCover === null) {
        return "cover";
      }

      if (s.strategy === null) {
        return "strategy";
      }

      if (s.strategy === "CONTRIBUTION_BASED") {
        if (
          s.contribution === null ||
          s.contribution <= 0 ||
          s.frequency === null
        ) {
          return "frequency";
        }
      }

      // A target date is optional, so the next required
      // step after the initial choices is plan review.
      if (!s.planId || !s.planId.trim()) {
        return "review";
      }

      if (!hasCompletedCoverDecision(s)) {
        return "protect";
      }

      if (!hasConfirmedPayment(s)) {
        return "pay";
      }

      return "done";
    },
    [snapshot],
  );

  return {
    ...snapshot,
    set,
    isComplete,
    getFirstIncompleteStep,
  };
}