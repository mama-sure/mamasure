import { apiClient } from "@/lib/api/client";
import type { JourneySelectionPayload } from "../types/journey";

export async function saveJourneyStage(payload: JourneySelectionPayload): Promise<void> {
  return apiClient<void>("/api/v1/onboarding/journey", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}