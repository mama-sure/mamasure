import type {
  TimelineOption,
  ServiceOption,
  HealthCoverOption,
} from "@/features/onboarding/types/preparing";
import type { IconName } from "./icons";

export type Choice<T> = { value: T; title: string; description: string; icon: IconName };

/**
 * IMPORTANT: the `value` strings below must match the unions in
 * "@/features/onboarding/types/preparing". Rename them here if yours differ.
 */
export const TIMELINE_OPTIONS: Choice<TimelineOption>[] = [
  { value: "within-3-months" as TimelineOption, title: "Within 3 months", description: "", icon: "calendarGrid" },
  { value: "3-6-months" as TimelineOption, title: "3 - 6 months", description: "", icon: "calendarGrid" },
  { value: "6-12-months" as TimelineOption, title: "6 - 12 months", description: "", icon: "calendarGrid" },
  { value: "12-24-months" as TimelineOption, title: "12 - 24 months", description: "", icon: "calendarGrid" },
  { value: "not-sure" as TimelineOption, title: "Not sure yet", description: "", icon: "calendarGrid" },
];

export const SERVICE_OPTIONS: Choice<ServiceOption>[] = [
  { value: "antenatal" as ServiceOption, title: "Antenatal visits", description: "Regular check-ups", icon: "pulse" },
  { value: "ultrasound" as ServiceOption, title: "Scans & lab tests", description: "Ultrasound and bloods", icon: "waves" },
  { value: "delivery" as ServiceOption, title: "Delivery", description: "Normal or C-section", icon: "bed" },
  { value: "postnatal" as ServiceOption, title: "Postnatal care", description: "Recovery for mum", icon: "heart" },
  { value: "newborn" as ServiceOption, title: "Newborn care", description: "Check-ups and vaccines", icon: "baby" },
  { value: "nutrition" as ServiceOption, title: "Nutrition", description: "Supplements and diet", icon: "seed" },
];

export const HEALTH_COVER_OPTIONS: Choice<HealthCoverOption>[] = [
  { value: "sha" as HealthCoverOption, title: "SHA", description: "Social Health Authority cover", icon: "shield" },
  { value: "private" as HealthCoverOption, title: "Private insurance", description: "A policy I pay for myself", icon: "wallet" },
  { value: "employer" as HealthCoverOption, title: "Employer cover", description: "Provided through my work", icon: "briefcase" },
  { value: "none" as HealthCoverOption, title: "No cover right now", description: "I'll pay out of pocket", icon: "heart" },
  { value: "unsure" as HealthCoverOption, title: "Not sure yet", description: "We'll help you work it out", icon: "help" },
];