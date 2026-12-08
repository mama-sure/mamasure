import type { PregnantOnboardingData } from "../types/pregnant";
import type { TrimesterOption } from "../types/pregnant";

export interface SaveTrimesterPayload {
  trimester: TrimesterOption;
}

export interface SaveEDDPayload {
  edd: string;
}

export interface CompletePregnantPayload {
  trimester: PregnantOnboardingData["trimester"];
  edd: PregnantOnboardingData["edd"];
  healthCover: PregnantOnboardingData["healthCover"];
  savingPurpose: PregnantOnboardingData["savingPurpose"];
  hospitalId: PregnantOnboardingData["hospitalId"];
  strategy: PregnantOnboardingData["strategy"];
  goalAmount: PregnantOnboardingData["goalAmount"];
  contributionFrequency: PregnantOnboardingData["contributionFrequency"];
  contributionAmount: PregnantOnboardingData["contributionAmount"];
  targetDate: PregnantOnboardingData["targetDate"];
  targetDateOption: PregnantOnboardingData["targetDateOption"];
  projectedMonthlyAmount: PregnantOnboardingData["projectedMonthlyAmount"];
  projectedTotalAmount: PregnantOnboardingData["projectedTotalAmount"];
  estimatedDurationMonths: PregnantOnboardingData["estimatedDurationMonths"];
}

// Mock delay to simulate network request
const mockDelay = (ms: number = 500) => new Promise(resolve => setTimeout(resolve, ms));

export async function saveTrimester(payload: SaveTrimesterPayload): Promise<void> {
  console.log("[Mock API] saveTrimester:", payload);
  await mockDelay();
  return;
}

export async function saveEDD(payload: SaveEDDPayload): Promise<void> {
  console.log("[Mock API] saveEDD:", payload);
  await mockDelay();
  return;
}

export async function saveHealthCover(payload: { healthCover: PregnantOnboardingData["healthCover"] }): Promise<void> {
  console.log("[Mock API] saveHealthCover:", payload);
  await mockDelay();
  return;
}

export async function saveSavingPurpose(payload: { saving_purpose: PregnantOnboardingData["savingPurpose"] }): Promise<void> {
  console.log("[Mock API] saveSavingPurpose:", payload);
  await mockDelay();
  return;
}

export async function saveHospital(payload: { hospital_id: PregnantOnboardingData["hospitalId"] }): Promise<void> {
  console.log("[Mock API] saveHospital:", payload);
  await mockDelay();
  return;
}

export async function saveStrategy(payload: { strategy: PregnantOnboardingData["strategy"] }): Promise<void> {
  console.log("[Mock API] saveStrategy:", payload);
  await mockDelay();
  return;
}

export async function saveGoalAmount(payload: { goal_amount: PregnantOnboardingData["goalAmount"] }): Promise<void> {
  console.log("[Mock API] saveGoalAmount:", payload);
  await mockDelay();
  return;
}

export async function saveContributionFrequency(payload: { contribution_frequency: PregnantOnboardingData["contributionFrequency"] }): Promise<void> {
  console.log("[Mock API] saveContributionFrequency:", payload);
  await mockDelay();
  return;
}

export async function saveContributionAmount(payload: { contribution_amount: PregnantOnboardingData["contributionAmount"] }): Promise<void> {
  console.log("[Mock API] saveContributionAmount:", payload);
  await mockDelay();
  return;
}

export async function saveTargetDate(payload: { target_date: PregnantOnboardingData["targetDate"]; target_date_option: PregnantOnboardingData["targetDateOption"] }): Promise<void> {
  console.log("[Mock API] saveTargetDate:", payload);
  await mockDelay();
  return;
}

export async function completePregnant(payload: CompletePregnantPayload): Promise<void> {
  console.log("[Mock API] completePregnant:", payload);
  await mockDelay();
  return;
}

export async function getPregnantSummary(): Promise<PregnantOnboardingData> {
  console.log("[Mock API] getPregnantSummary");
  await mockDelay();
  return {
    trimester: "second",
    edd: "2027-06-15",
    healthCover: "yes",
    savingPurpose: "top_up",
    hospitalId: "hospital_1",
    strategy: "goal_based",
    goalAmount: 150000,
    contributionFrequency: "monthly",
    contributionAmount: 5000,
    targetDate: "2027-06-01",
    targetDateOption: "set_date",
    projectedMonthlyAmount: 12500,
    projectedTotalAmount: 150000,
    estimatedDurationMonths: 12,
  };
}