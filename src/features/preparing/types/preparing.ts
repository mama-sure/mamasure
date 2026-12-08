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

export interface PreparingOnboardingData {
  timeline: TimelineOption | null;
  services: ServiceOption[];
  healthCover: HealthCoverOption | null;
}

export type PreparingStep = 1 | 2 | 3;

export const STEP_LABELS: Record<PreparingStep, string> = {
  1: "Plan",
  2: "Prepare",
  3: "Protect",
};