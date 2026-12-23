// src/content/trust.ts — Centralised trust / custody claims (§2)
// The bank claim is only true once the bank partnership is confirmed.
// Default true in mock/demo; must be flipped by a human for production via NEXT_PUBLIC_TRUST_BANK_CLAIM_ENABLED.
export const TRUST_BANK_CLAIM_ENABLED =
  typeof process !== "undefined" && process.env.NEXT_PUBLIC_TRUST_BANK_CLAIM_ENABLED !== "false";

export const trustCopy = (granted: boolean) => {
  if (granted) {
    return {
      title: "Your money is held by a licensed bank.",
      body: "Mama Sure is not a bank.",
    };
  }
  return {
    title: "Your savings are handled under the terms we publish before payments begin.",
    body: "",
  };
};

export const UNDERWRITERS = ["Underwriter A · sample", "Underwriter B · sample"];
