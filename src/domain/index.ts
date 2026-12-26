// src/domain/index.ts
export type { ISODate } from "./dates";
export { addDays, diffDays, fmtDate, todayNairobi, weeksUntil, utc } from "./dates";
export { kes, kesRaw, formatAmount, MIN_CONTRIBUTION, MAX_SINGLE_CONTRIBUTION, MIN_WITHDRAWAL, FIRST_TIME_SERVICE_CHARGE } from "./money";
export type { Stage, Frequency, PlanDraft, PaceWarning, TargetDateCode, TargetDateValidation, EddValidation } from "./plan";
export {
  isPregnant,
  periodDays,
  unitLabel,
  monthsToTarget,
  periodCount,
  projectedTotal,
  monthlyEquivalent,
  nextDueDate,
  paceWarning,
  fixLowerContribution,
  suggestTargetDate,
  validateTargetDate,
  validateEdd,
  trimesterForWeeks,
  eddFromTrimester,
  journeyWeek,
  journeyProgress,
  preparingHorizonMonths,
  dashboardProgress,
  whatIfProjection,
} from "./plan";
export type { Clock } from "./clock";
export { RealClock, FakeClock, setClock, getClock, today } from "./clock";
