export type JourneyStage = "preparing" | "pregnant" | "postpartum";

export interface JourneyOption {
  value: string;
  label: string;
  description: string;
  icon: string;
}

export interface JourneySelectionPayload {
  journey_stage: string;
}

export interface PreparingOnboardingData {
  journey_stage: string;
}

export type PreparingStep = 1 | 2 | 3;

export const STEP_LABELS: Record<PreparingStep, string> = {
  1: "Plan",
  2: "Prepare",
  3: "Protect",
};