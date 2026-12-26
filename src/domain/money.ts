// src/domain/money.ts — Whole KES, no float arithmetic
export const MIN_CONTRIBUTION = 100;
export const MAX_SINGLE_CONTRIBUTION = 150_000;
export const MIN_WITHDRAWAL = 100;
export const FIRST_TIME_SERVICE_CHARGE = 100;

export const kes = (n: number): string => `KES ${Math.round(n).toLocaleString("en-KE")}`;

export const kesRaw = (n: number): number => Math.round(n);

export const formatAmount = (n: number): string => Math.round(n).toLocaleString("en-KE");
