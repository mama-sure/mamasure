import { apiClient } from "@/lib/api/client";
import type { PreparingOnboardingData } from "../types/preparing";

export async function saveJourneyStage(payload: { journey_stage: string }): Promise<void> {
  return apiClient<void>("/api/v1/onboarding/journey", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function saveJourney(payload: { stage: string }): Promise<void> {
  return apiClient<void>("/api/v1/onboarding/journey", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getPreparingSummary(): Promise<PreparingOnboardingData> {
  return apiClient<PreparingOnboardingData>("/api/v1/onboarding/summary");
}