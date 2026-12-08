export type JourneyStage = "preparing" | "pregnant" | "postpartum";

export interface JourneyOption {
  value: JourneyStage;
  label: string;
  description: string;
  icon: string;
}

export const JOURNEY_OPTIONS: JourneyOption[] = [
  {
    value: "preparing",
    label: "Preparing for Pregnancy",
    description: "Planning ahead, tracking cycles, getting ready for conception",
    icon: "calendar",
  },
  {
    value: "pregnant",
    label: "I'm Pregnant",
    description: "Week-by-week guidance, appointments, milestones, and birth prep",
    icon: "baby",
  },
  {
    value: "postpartum",
    label: "After Baby",
    description: "Recovery support, newborn care, feeding guidance, mental wellness",
    icon: "heart",
  },
];

export interface JourneySelectionPayload {
  journey_stage: JourneyStage;
}