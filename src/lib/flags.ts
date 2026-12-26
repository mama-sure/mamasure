// src/lib/flags.ts — Typed feature flags (§4.2)
export const FLAGS = {
  API_MODE: (process.env.NEXT_PUBLIC_API_MODE ?? "mock") as "mock" | "live",
  DEVTOOLS:
    typeof process !== "undefined" && process.env.NEXT_PUBLIC_DEVTOOLS === "true",
  TRUST_BANK_CLAIM_ENABLED:
    typeof process !== "undefined" && process.env.NEXT_PUBLIC_TRUST_BANK_CLAIM_ENABLED !== "false",
  DARK_MODE:
    typeof process !== "undefined" && process.env.NEXT_PUBLIC_DARK_MODE === "true",
  PUSH: typeof process !== "undefined" && process.env.NEXT_PUBLIC_PUSH === "true",
  ASSISTANT_LIVE:
    typeof process !== "undefined" && process.env.NEXT_PUBLIC_ASSISTANT_LIVE === "true",
} as const;

export type FlagName = keyof typeof FLAGS;

export const isFlag = (name: FlagName): boolean => Boolean(FLAGS[name]);
