// src/domain/plan.ts — Pure plan math (§8)
import { addDays, diffDays, fmtDate, ISODate, weeksUntil } from "./dates";
import { kes, MIN_CONTRIBUTION } from "./money";

export type Stage = "preparing" | "pregnant" | "after";
export type Frequency = "Daily" | "Weekly" | "Monthly" | "Custom";

export interface PlanDraft {
  stage: Stage;
  contribution: number;
  frequency: Frequency;
  customIntervalDays: number; // 2..90, default 14
  targetDate: ISODate | null;
  edd: ISODate | null;
}

export const isPregnant = (p: PlanDraft): boolean => p.stage === "pregnant";

export const periodDays = (f: Frequency, custom = 14): number =>
  f === "Daily"
    ? 1
    : f === "Weekly"
      ? 7
      : f === "Monthly"
        ? 30
        : Math.max(2, custom || 14);

export const unitLabel = (f: Frequency, custom = 14): string => {
  if (f === "Daily") return "a day";
  if (f === "Weekly") return "a week";
  if (f === "Monthly") return "a month";
  return `every ${custom || 14} days`;
};

export const monthsToTarget = (p: PlanDraft, today: ISODate): number => {
  if (p.targetDate === null) {
    if (isPregnant(p) && p.edd) {
      return Math.max(1, Math.round((weeksUntil(p.edd, today) - 2) / 4.33));
    }
    return 12;
  }
  return Math.max(1, Math.round(diffDays(p.targetDate, today) / 30.4));
};

export const periodCount = (p: PlanDraft, t: ISODate): number =>
  Math.max(1, Math.round((monthsToTarget(p, t) * 30) / periodDays(p.frequency, p.customIntervalDays)));

export const projectedTotal = (p: PlanDraft, t: ISODate): number =>
  p.contribution * periodCount(p, t);

export const monthlyEquivalent = (p: PlanDraft): number =>
  (p.contribution * 30) / periodDays(p.frequency, p.customIntervalDays);

export const nextDueDate = (p: PlanDraft, today: ISODate): ISODate =>
  addDays(today, periodDays(p.frequency, p.customIntervalDays));

export type PaceWarning = {
  title: string;
  body: string;
} | null;

export const paceWarning = (p: PlanDraft, today: ISODate): PaceWarning => {
  if (p.targetDate === null) return null;
  const m = monthlyEquivalent(p);
  const short = isPregnant(p) && p.edd ? weeksUntil(p.edd, today) < 8 : monthsToTarget(p, today) <= 2;
  if ((short && m > 15_000) || m > 35_000) {
    return {
      title: short ? "Tight timeline and a high pace" : "High contribution pace",
      body: `${kes(p.contribution)} ${unitLabel(p.frequency, p.customIntervalDays)} is a big ask${
        short ? " in this timeframe" : ""
      }. Starting smaller still helps.`,
    };
  }
  return null;
};

export const fixLowerContribution = (p: PlanDraft): number =>
  Math.max(MIN_CONTRIBUTION, Math.round((p.contribution * 0.75) / 50) * 50);

export type TargetDateCode = "TARGET_AFTER_EDD" | "TARGET_TOO_CLOSE_TO_EDD" | "TARGET_IN_PAST";

export type TargetDateValidation =
  | { ok: true }
  | { ok: false; code: TargetDateCode; message: string; suggested: ISODate };

export const suggestTargetDate = (edd: ISODate, today: ISODate): ISODate => {
  const lim = addDays(edd, -14);
  const min = addDays(today, 7);
  return lim < min ? min : lim;
};

export const validateTargetDate = (p: PlanDraft, today: ISODate): TargetDateValidation => {
  if (!isPregnant(p) || p.targetDate === null || !p.edd) return { ok: true };
  const E = p.edd;
  const T = p.targetDate;
  const lim = addDays(E, -14);
  const min = addDays(today, 7);
  const suggested = lim < min ? min : lim;
  const cap = lim < min ? E : lim;

  if (T > E) {
    return {
      ok: false,
      code: "TARGET_AFTER_EDD",
      suggested,
      message: `Your target date (${fmtDate(T)}) is after your expected delivery date (${fmtDate(E)}). Delivery costs fall due at birth, so your savings need to be ready before then.`,
    };
  }
  if (T > cap) {
    return {
      ok: false,
      code: "TARGET_TOO_CLOSE_TO_EDD",
      suggested,
      message: `Your target date (${fmtDate(T)}) is too close to your expected delivery date (${fmtDate(E)}). Aim to finish at least 2 weeks earlier, in case baby comes early.`,
    };
  }
  if (T < min) {
    return {
      ok: false,
      code: "TARGET_IN_PAST",
      suggested,
      message: "Choose a target date at least a week from today.",
    };
  }
  return { ok: true };
};

// EDD validity
export type EddValidation = { ok: true; weeks: number } | { ok: false; message: string };

export const validateEdd = (edd: ISODate, today: ISODate): EddValidation => {
  const w = weeksUntil(edd, today);
  if (w <= 0) {
    return { ok: false, message: "That date is in the past. Choose a future date." };
  }
  if (w > 40) {
    return { ok: false, message: "An expected delivery date is usually within 40 weeks." };
  }
  return { ok: true, weeks: w };
};

export const trimesterForWeeks = (weeks: number): "First" | "Second" | "Third" => {
  if (weeks < 14) return "First";
  if (weeks < 28) return "Second";
  return "Third";
};

export const eddFromTrimester = (trimester: number, today: ISODate): ISODate => {
  const weeksPregnant = { 1: 8, 2: 20, 3: 32 }[trimester] ?? 8;
  return addDays(today, (40 - weeksPregnant) * 7);
};

// Journey week
export const journeyWeek = (edd: ISODate, today: ISODate): number =>
  Math.max(4, Math.min(40, 40 - weeksUntil(edd, today)));

export const journeyProgress = (edd: ISODate, today: ISODate): number =>
  Math.round((journeyWeek(edd, today) / 40) * 100);

// Preparing timeline -> saving horizon (months)
export const preparingHorizonMonths = (monthsKey: string): number => {
  const map: Record<string, number> = { "3": 9, "6": 12, "12": 18, "24": 24, "0": 12 };
  return map[monthsKey] ?? 12;
};

// Dashboard progress
export const dashboardProgress = (saved: number, projectedTotal: number): number => {
  if (projectedTotal <= 0) return 0;
  return Math.min(100, Math.round((Math.max(0, saved) / projectedTotal) * 100));
};

// What-if slider projection (never mutates)
export const whatIfProjection = (contribution: number, frequency: Frequency, customIntervalDays: number, today: ISODate, targetDate: ISODate | null): number => {
  const draft: PlanDraft = {
    stage: "pregnant",
    contribution,
    frequency,
    customIntervalDays,
    targetDate,
    edd: null,
  };
  return projectedTotal(draft, today);
};
