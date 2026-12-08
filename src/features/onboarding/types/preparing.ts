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
  timeline: TimelineOption | null;
  services: ServiceOption[];
  healthCover: HealthCoverOption | null;
  savingPurpose: SavingPurposeOption | null;
  hospitalId: string | null;
  strategy: StrategyOption | null;
  goalAmount: number | null;
  contributionFrequency: ContributionFrequencyOption | null;
  contributionAmount: number | null;
  targetDate: string | null;
  targetDateOption: TargetDateOption | null;
  projectedMonthlyAmount: number | null;
  projectedTotalAmount: number | null;
  estimatedDurationMonths: number | null;
}

export type TimelineOption = 
  | "within_3_months"
  | "3_to_6_months"
  | "6_to_12_months"
  | "12_to_24_months"
  | "not_sure";

export type ServiceOption = 
  | "antenatal_clinic"
  | "delivery"
  | "hospital_stay"
  | "postnatal_care";

export type HealthCoverOption = 
  | "yes"
  | "no"
  | "not_sure";

export type SavingPurposeOption = 
  | "substitute"
  | "top_up"
  | "emergency_costs"
  | "other";

export type StrategyOption = 
  | "goal_based"
  | "contribution_based";

export type ContributionFrequencyOption = 
  | "daily"
  | "weekly"
  | "monthly"
  | "custom";

export type TargetDateOption = 
  | "set_date"
  | "decide_later"
  | null;

export interface GoalAmountConfig {
  value: number;
  label: string;
  isCustom?: boolean;
}

export interface ContributionAmountConfig {
  value: number;
  label: string;
  isCustom?: boolean;
}

export interface FrequencyConfig {
  value: ContributionFrequencyOption;
  label: string;
  description: string;
  icon: string;
}

export interface TimelineOptionConfig {
  value: TimelineOption;
  label: string;
  description?: string;
}

export interface ServiceOptionConfig {
  value: ServiceOption;
  label: string;
  description: string;
  icon: string;
}

export interface HealthCoverOptionConfig {
  value: HealthCoverOption;
  label: string;
  description: string;
  icon: string;
}

export interface SavingPurposeConfig {
  value: SavingPurposeOption;
  label: string;
  description: string;
  icon: string;
}

export interface StrategyConfig {
  value: StrategyOption;
  label: string;
  description: string;
  icon: string;
}

export interface HospitalOption {
  id: string;
  name: string;
  location: string;
  tier: string;
  partner: boolean;
}

export const TIMELINE_OPTIONS: TimelineOptionConfig[] = [
  { value: "within_3_months", label: "Within 3 months" },
  { value: "3_to_6_months", label: "3 - 6 months" },
  { value: "6_to_12_months", label: "6 - 12 months" },
  { value: "12_to_24_months", label: "12 - 24 months" },
  { value: "not_sure", label: "Not sure yet" },
];

export const SERVICE_OPTIONS: ServiceOptionConfig[] = [
  {
    value: "antenatal_clinic",
    label: "Antenatal Clinic",
    description: "Check-ups and scans before pregnancy and during pregnancy.",
    icon: "stethoscope",
  },
  {
    value: "delivery",
    label: "Delivery",
    description: "Labour and delivery costs.",
    icon: "delivery",
  },
  {
    value: "hospital_stay",
    label: "Hospital Stay",
    description: "Maternity ward charges.",
    icon: "hospital",
  },
  {
    value: "postnatal_care",
    label: "Postnatal care",
    description: "Recovery and follow-up care.",
    icon: "mother_baby",
  },
];

export const HEALTH_COVER_OPTIONS: HealthCoverOptionConfig[] = [
  {
    value: "yes",
    label: "Yes",
    description: "I have health cover.",
    icon: "shield_check",
  },
  {
    value: "no",
    label: "No",
    description: "I don't have cover yet.",
    icon: "shield_alert",
  },
  {
    value: "not_sure",
    label: "Not sure",
    description: "I'm not sure yet.",
    icon: "shield_question",
  },
];

export const SAVING_PURPOSE_OPTIONS: SavingPurposeConfig[] = [
  {
    value: "substitute",
    label: "Substitute",
    description: "Alternative to your health cover",
    icon: "swap",
  },
  {
    value: "top_up",
    label: "Top Up (Add On)",
    description: "An additional amount to your current health cover",
    icon: "plus",
  },
  {
    value: "emergency_costs",
    label: "Emergency Costs",
    description: "Just in case something comes up before, during or after pregnancy",
    icon: "alert_circle",
  },
  {
    value: "other",
    label: "Other",
    description: "Just save to have something or reasons known best to you",
    icon: "more",
  },
];

export const STRATEGY_OPTIONS: StrategyConfig[] = [
  {
    value: "goal_based",
    label: "Goal Based",
    description: "I know roughly how much I want to save",
    icon: "target",
  },
  {
    value: "contribution_based",
    label: "Contribution Based",
    description: "I will start with what I can afford each week or month",
    icon: "calendar",
  },
];

export const GOAL_AMOUNT_OPTIONS: GoalAmountConfig[] = [
  { value: 50000, label: "KES 50,000" },
  { value: 70000, label: "KES 70,000" },
  { value: 90000, label: "KES 90,000" },
  { value: 150000, label: "KES 150,000" },
  { value: 200000, label: "KES 200,000" },
  { value: 0, label: "Custom Amount", isCustom: true },
];

export const FREQUENCY_OPTIONS: FrequencyConfig[] = [
  {
    value: "daily",
    label: "Daily",
    description: "Small consistent amounts",
    icon: "calendar",
  },
  {
    value: "weekly",
    label: "Weekly",
    description: "Good for steady progress",
    icon: "calendar",
  },
  {
    value: "monthly",
    label: "Monthly",
    description: "Most common choice",
    icon: "calendar",
  },
  {
    value: "custom",
    label: "Custom",
    description: "Set your own way",
    icon: "more",
  },
];

export const CONTRIBUTION_AMOUNT_OPTIONS: Record<ContributionFrequencyOption, ContributionAmountConfig[]> = {
  daily: [
    { value: 200, label: "KES 200/day" },
    { value: 500, label: "KES 500/day" },
    { value: 1000, label: "KES 1,000/day" },
    { value: 0, label: "Custom Amount", isCustom: true },
  ],
  weekly: [
    { value: 200, label: "KES 200/week" },
    { value: 500, label: "KES 500/week" },
    { value: 1000, label: "KES 1,000/week" },
    { value: 2000, label: "KES 2,000/week" },
    { value: 5000, label: "KES 5,000/week" },
    { value: 0, label: "Custom Amount", isCustom: true },
  ],
  monthly: [
    { value: 2000, label: "KES 2,000/month" },
    { value: 5000, label: "KES 5,000/month" },
    { value: 10000, label: "KES 10,000/month" },
    { value: 20000, label: "KES 20,000/month" },
    { value: 50000, label: "KES 50,000/month" },
    { value: 0, label: "Custom Amount", isCustom: true },
  ],
  custom: [
    { value: 0, label: "Custom Amount", isCustom: true },
  ],
};

export const TARGET_DATE_OPTIONS: { value: Exclude<TargetDateOption, null>; label: string; description: string; icon: string }[] = [
  {
    value: "set_date",
    label: "Set a target date",
    description: "Get a projection for a specific date",
    icon: "calendar",
  },
  {
    value: "decide_later",
    label: "I will decide later",
    description: "Save at your own pace, no fixed date",
    icon: "calendar",
  },
];

export const HOSPITAL_OPTIONS: HospitalOption[] = [
  {
    id: "hospital_1",
    name: "Nairobi Women's Hospital",
    location: "Nairobi, Kenya",
    tier: "Tier 1",
    partner: true,
  },
  {
    id: "hospital_2",
    name: "Aga Khan University Hospital",
    location: "Nairobi, Kenya",
    tier: "Tier 1",
    partner: true,
  },
  {
    id: "hospital_3",
    name: "MP Shah Hospital",
    location: "Nairobi, Kenya",
    tier: "Tier 2",
    partner: true,
  },
  {
    id: "hospital_4",
    name: "Mater Hospital",
    location: "Nairobi, Kenya",
    tier: "Tier 2",
    partner: true,
  },
  {
    id: "hospital_5",
    name: "Kenyatta National Hospital",
    location: "Nairobi, Kenya",
    tier: "Tier 3",
    partner: true,
  },
];

export type PreparingStep = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export const STEP_LABELS: Record<PreparingStep, string> = {
  1: "Plan",
  2: "Prepare",
  3: "Protect",
  4: "Purpose",
  5: "Hospital",
  6: "Strategy",
  7: "Goal / Frequency",
  8: "Amount / Date",
  9: "Review",
  10: "Contribute",
  11: "Complete",
  12: "Complete",
};