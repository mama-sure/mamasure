// src/domain/dates.ts — ISO 'YYYY-MM-DD' strings, Africa/Nairobi, no DST, no off-by-one
export type ISODate = string;

const DAY = 86_400_000;

export const utc = (d: ISODate): number => {
  const [y, m, dd] = d.split("-").map((v) => Number(v));
  return Date.UTC(y, m - 1, dd);
};

export const todayNairobi = (): ISODate =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Nairobi" }).format(new Date());

export const addDays = (d: ISODate, n: number): ISODate =>
  new Date(utc(d) + n * DAY).toISOString().slice(0, 10);

export const diffDays = (a: ISODate, b: ISODate): number =>
  Math.round((utc(a) - utc(b)) / DAY);

export const weeksUntil = (d: ISODate, today: ISODate): number =>
  Math.round(diffDays(d, today) / 7);

export const fmtDate = (d: ISODate): string =>
  new Date(utc(d)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }); // "3 Dec 2026"
