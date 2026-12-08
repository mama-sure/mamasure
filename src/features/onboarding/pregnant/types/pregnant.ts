export type TrimesterOption = "first" | "second" | "third";

export interface TrimesterConfig {
  value: TrimesterOption;
  label: string;
  weeks: string;
  description: string;
  icon: string;
}

export const TRIMESTER_OPTIONS: TrimesterConfig[] = [
  {
    value: "first",
    label: "First Trimester",
    weeks: "0 - 13 weeks",
    description: "Early pregnancy - foundation building",
    icon: "seedling",
  },
  {
    value: "second",
    label: "Second Trimester",
    weeks: "14 - 27 weeks",
    description: "Growth spurt - planning for delivery",
    icon: "heart_pulse",
  },
  {
    value: "third",
    label: "Third Trimester",
    weeks: "28+ weeks",
    description: "Final stretch - delivery approaching",
    icon: "baby",
  },
];

export interface PregnantOnboardingData {
  trimester: TrimesterOption | null;
  edd: string | null;
  healthCover: "yes" | "no" | "not_sure" | null;
  savingPurpose: "substitute" | "top_up" | "emergency_costs" | "other" | null;
  hospitalId: string | null;
  strategy: "goal_based" | "contribution_based" | null;
  goalAmount: number | null;
  contributionFrequency: "daily" | "weekly" | "monthly" | "custom" | null;
  contributionAmount: number | null;
  targetDate: string | null;
  targetDateOption: "set_date" | "decide_later" | null;
  projectedMonthlyAmount: number | null;
  projectedTotalAmount: number | null;
  estimatedDurationMonths: number | null;
}

export type PregnantStep = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export const PREGNANT_STEP_LABELS: Record<PregnantStep, string> = {
  1: "Info",
  2: "Stage",
  3: "Date",
  4: "Cover",
  5: "Purpose",
  6: "Hospital",
  7: "Strategy",
  8: "Amount",
  9: "Frequency",
  10: "Date",
  11: "Review",
  12: "Contribute",
};