import type { PreparingOnboardingData } from "../types/preparing";
import type { 
  SavingPurposeOption, 
  StrategyOption,
  ContributionFrequencyOption,
  TargetDateOption
} from "../types/preparing";

export interface SaveTimelinePayload {
  journey_stage: string;
}

export interface SaveServicesPayload {
  services: PreparingOnboardingData["services"];
}

export interface SaveHealthCoverPayload {
  healthCover: PreparingOnboardingData["healthCover"];
}

export interface SaveSavingPurposePayload {
  saving_purpose: SavingPurposeOption;
}

export interface SaveHospitalPayload {
  hospital_id: string | null;
}

export interface SaveStrategyPayload {
  strategy: StrategyOption;
}

export interface SaveGoalAmountPayload {
  goal_amount: number;
}

export interface SaveContributionFrequencyPayload {
  contribution_frequency: ContributionFrequencyOption;
}

export interface SaveContributionAmountPayload {
  contribution_amount: number;
}

export interface SaveTargetDatePayload {
  target_date: string | null;
  target_date_option: TargetDateOption;
}

export interface CompletePreparingPayload {
  timeline: PreparingOnboardingData["timeline"];
  services: PreparingOnboardingData["services"];
  healthCover: PreparingOnboardingData["healthCover"];
  savingPurpose: PreparingOnboardingData["savingPurpose"];
  hospitalId: PreparingOnboardingData["hospitalId"];
  strategy: PreparingOnboardingData["strategy"];
  goalAmount: PreparingOnboardingData["goalAmount"];
  contributionFrequency: PreparingOnboardingData["contributionFrequency"];
  contributionAmount: PreparingOnboardingData["contributionAmount"];
  targetDate: PreparingOnboardingData["targetDate"];
  targetDateOption: PreparingOnboardingData["targetDateOption"];
  projectedMonthlyAmount: PreparingOnboardingData["projectedMonthlyAmount"];
  projectedTotalAmount: PreparingOnboardingData["projectedTotalAmount"];
  estimatedDurationMonths: PreparingOnboardingData["estimatedDurationMonths"];
}

// Mock delay to simulate network request
const mockDelay = (ms: number = 500) => new Promise(resolve => setTimeout(resolve, ms));

export async function saveJourneyStage(payload: SaveTimelinePayload): Promise<void> {
  console.log("[Mock API] saveJourneyStage:", payload);
  await mockDelay();
  return;
}

export async function saveServices(payload: SaveServicesPayload): Promise<void> {
  console.log("[Mock API] saveServices:", payload);
  await mockDelay();
  return;
}

export async function saveHealthCover(payload: SaveHealthCoverPayload): Promise<void> {
  console.log("[Mock API] saveHealthCover:", payload);
  await mockDelay();
  return;
}

export async function saveSavingPurpose(payload: SaveSavingPurposePayload): Promise<void> {
  console.log("[Mock API] saveSavingPurpose:", payload);
  await mockDelay();
  return;
}

export async function saveHospital(payload: SaveHospitalPayload): Promise<void> {
  console.log("[Mock API] saveHospital:", payload);
  await mockDelay();
  return;
}

export async function saveStrategy(payload: SaveStrategyPayload): Promise<void> {
  console.log("[Mock API] saveStrategy:", payload);
  await mockDelay();
  return;
}

export async function saveGoalAmount(payload: SaveGoalAmountPayload): Promise<void> {
  console.log("[Mock API] saveGoalAmount:", payload);
  await mockDelay();
  return;
}

export async function saveContributionFrequency(payload: SaveContributionFrequencyPayload): Promise<void> {
  console.log("[Mock API] saveContributionFrequency:", payload);
  await mockDelay();
  return;
}

export async function saveContributionAmount(payload: SaveContributionAmountPayload): Promise<void> {
  console.log("[Mock API] saveContributionAmount:", payload);
  await mockDelay();
  return;
}

export async function saveTargetDate(payload: SaveTargetDatePayload): Promise<void> {
  console.log("[Mock API] saveTargetDate:", payload);
  await mockDelay();
  return;
}

export async function completePreparing(payload: CompletePreparingPayload): Promise<void> {
  console.log("[Mock API] completePreparing:", payload);
  await mockDelay();
  return;
}

export async function getPreparingSummary(): Promise<PreparingOnboardingData> {
  console.log("[Mock API] getPreparingSummary");
  await mockDelay();
  // Return mock data
  return {
    timeline: "within_3_months",
    services: ["antenatal_clinic", "delivery"],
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