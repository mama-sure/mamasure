import { apiClient } from "@/lib/api/client";
import type { PreparingOnboardingData } from "../types/preparing";

export interface SaveTimelinePayload {
  timeline: PreparingOnboardingData["timeline"];
}

export interface SaveServicesPayload {
  services: PreparingOnboardingData["services"];
}

export interface SaveHealthCoverPayload {
  healthCover: PreparingOnboardingData["healthCover"];
}

export interface CompletePreparingPayload {
  timeline: PreparingOnboardingData["timeline"];
  services: PreparingOnboardingData["services"];
  healthCover: PreparingOnboardingData["healthCover"];
}

export async function saveTimeline(payload: SaveTimelinePayload): Promise<void> {
  return apiClient<void>("/api/v1/preparing/timeline", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function saveServices(payload: SaveServicesPayload): Promise<void> {
  return apiClient<void>("/api/v1/preparing/services", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function saveHealthCover(payload: SaveHealthCoverPayload): Promise<void> {
  return apiClient<void>("/api/v1/preparing/health-cover", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function completePreparing(payload: CompletePreparingPayload): Promise<void> {
  return apiClient<void>("/api/v1/preparing/complete", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getPreparingSummary(): Promise<PreparingOnboardingData> {
  return apiClient<PreparingOnboardingData>("/api/v1/preparing/summary");
}