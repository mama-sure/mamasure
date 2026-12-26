
"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Clock3,
  Coins,
  Info,
  Sparkles,
} from "lucide-react";

import { useOnboardingDraft } from "@/store/onboarding";
import { OnboardingShell } from "@/components/feature/onboarding/OnboardingShell";
import { Field } from "@/components/ui";
import { Button, cn } from "@/components/ui";
import { kes, MIN_CONTRIBUTION } from "@/domain";

const CHIPS = [200, 500, 1000, 2000, 5000] as const;

const FREQUENCIES = [
  {
    id: "Daily",
    label: "Daily",
    description: "Every day",
    unit: "day",
    days: 1,
  },
  {
    id: "Weekly",
    label: "Weekly",
    description: "Once a week",
    unit: "week",
    days: 7,
  },
  {
    id: "Monthly",
    label: "Monthly",
    description: "Once a month",
    unit: "month",
    days: 30,
  },
  {
    id: "Custom",
    label: "Custom",
    description: "Choose your interval",
    unit: "custom",
    days: 0,
  },
] as const;

type FrequencyOption = (typeof FREQUENCIES)[number]["id"];

export default function FrequencyPage() {
  const router = useRouter();

  const {
    contribution,
    frequency,
    customIntervalDays,
    set,
  } = useOnboardingDraft();

  // Derive the displayed values from the central onboarding store.
  const amount = contribution === null ? "" : String(contribution);

  const freq: FrequencyOption = frequency ?? "Weekly";

  const customDays = String(customIntervalDays || 14);

  const selectedAmount = contribution ?? 0;

  // Persist the default frequency when the user first visits this page.
  useEffect(() => {
    if (!frequency) {
      set({
        frequency: "Weekly",
      });
    }
  }, [frequency, set]);

  const periodDays = useMemo(() => {
    switch (freq) {
      case "Daily":
        return 1;

      case "Weekly":
        return 7;

      case "Monthly":
        return 30;

      case "Custom":
        return Math.max(1, Number(customDays) || 14);
    }
  }, [freq, customDays]);

  const projected = useMemo(() => {
    if (selectedAmount <= 0) return 0;

    const estimatedPeriods = 180 / periodDays;

    return Math.round(selectedAmount * estimatedPeriods);
  }, [selectedAmount, periodDays]);

  const amountIsValid = selectedAmount >= MIN_CONTRIBUTION;

  const customDaysNumber = Number(customDays);

  const customDaysValid =
    freq !== "Custom" ||
    (
      Number.isInteger(customDaysNumber) &&
      customDaysNumber >= 2 &&
      customDaysNumber <= 365
    );

  const isValid =
    amountIsValid &&
    frequency !== null &&
    customDaysValid;

  const handleChip = useCallback(
    (value: number) => {
      set({
        contribution: value,
      });
    },
    [set]
  );

  const handleAmountChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value.replace(/\D/g, "");

      set({
        contribution: value ? Number(value) : null,
      });
    },
    [set]
  );

  const handleFrequency = useCallback(
    (value: FrequencyOption) => {
      set({
        frequency: value,
        ...(value === "Custom"
          ? {
              customIntervalDays:
                Math.max(2, Number(customDays) || 14),
            }
          : {}),
      });
    },
    [customDays, set]
  );

  const handleCustomDaysChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value.replace(/\D/g, "").slice(0, 3);

      set({
        customIntervalDays: value ? Number(value) : 0,
      });
    },
    [set]
  );

  const goNext = useCallback(() => {
    if (!isValid) return;

    router.push("/onboarding/target-date");
  }, [isValid, router]);

  const amountError =
    selectedAmount > 0 && selectedAmount < MIN_CONTRIBUTION
      ? `Minimum contribution is ${kes(MIN_CONTRIBUTION)}.`
      : undefined;

  const customDaysError =
    freq === "Custom" && !customDaysValid
      ? "Choose an interval between 2 and 365 days."
      : undefined;

  return (
    <OnboardingShell
      currentStep="frequency"
      completedSteps={["stage", "strategy"]}
      direction="forward"
      showBack
      onBack={() => router.push("/onboarding/strategy")}
    >
      <section className="flex flex-1 flex-col">
        <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col">

          {/* Introduction */}
          <div className="mb-7 sm:mb-8">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F6EEFF]">
              <Coins
                className="h-5 w-5 text-[#7B19E6]"
                strokeWidth={1.8}
              />
            </div>

            <p className="mb-2 text-[11px] font-bold uppercase tracking-[1.5px] text-[#7B19E6]">
              Your savings plan
            </p>

            <h1 className="text-balance text-[26px] font-bold leading-[1.2] tracking-[-0.7px] text-[#101B4D] sm:text-[32px]">
              How much, and how often?
            </h1>

            <p className="mt-2 max-w-lg text-[14px] leading-6 text-[#64748B]">
              Choose an amount you can comfortably set aside and how
              frequently you would like to contribute.
            </p>
          </div>

          {/* Contribution amount */}
          <div>
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#7B19E6]">
                Choose your amount
              </p>

              <span className="text-[11px] text-[#94A3B8]">
                In Kenyan shillings
              </span>
            </div>

            {/* Quick amount selection */}
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {CHIPS.map((value) => {
                const selected = selectedAmount === value;

                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => handleChip(value)}
                    aria-pressed={selected}
                    className={cn(
                      "relative flex min-h-[46px] items-center justify-center rounded-xl border px-2 py-2.5 text-[13px] font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B19E6]",
                      selected
                        ? "border-[#7B19E6] bg-[#F6EEFF] text-[#101B4D] shadow-[0_3px_10px_rgba(123,25,230,0.08)]"
                        : "border-[#E8E2EF] bg-white text-[#64748B] hover:border-[#CFC1E1] hover:bg-[#FCFAFF]"
                    )}
                  >
                    {selected && (
                      <Check className="absolute right-1.5 top-1.5 h-3 w-3 text-[#7B19E6]" />
                    )}

                    {kes(value)}
                  </button>
                );
              })}
            </div>

            {/* Manual amount input */}
            <div className="mt-5">
              <Field
                id="freq-amount"
                label="Or enter another amount"
                type="text"
                inputMode="numeric"
                value={amount}
                onChange={handleAmountChange}
                placeholder="Enter amount in KES"
                error={amountError}
              />

              <p className="mt-2 text-[11px] leading-5 text-[#94A3B8]">
                Minimum contribution: {kes(MIN_CONTRIBUTION)}.
              </p>
            </div>
          </div>

          {/* Frequency selection */}
          <div className="mt-7">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#7B19E6]">
                Contribution frequency
              </p>

              <Clock3 className="h-4 w-4 text-[#94A3B8]" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              {FREQUENCIES.map((option) => {
                const selected = freq === option.id;

                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handleFrequency(option.id)}
                    aria-pressed={selected}
                    className={cn(
                      "relative flex min-h-[84px] flex-col items-start justify-center rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B19E6]",
                      selected
                        ? "border-[#7B19E6] bg-[#F6EEFF] shadow-[0_4px_14px_rgba(123,25,230,0.08)]"
                        : "border-[#E8E2EF] bg-white hover:border-[#CFC1E1] hover:bg-[#FCFAFF]"
                    )}
                  >
                    {selected && (
                      <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-[#7B19E6] text-white">
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                    )}

                    <span
                      className={cn(
                        "text-[14px] font-bold",
                        selected
                          ? "text-[#101B4D]"
                          : "text-[#334155]"
                      )}
                    >
                      {option.label}
                    </span>

                    <span className="mt-1 text-[11px] text-[#94A3B8]">
                      {option.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom interval */}
          {freq === "Custom" && (
            <div className="mt-4 rounded-2xl border border-[#E8E2EF] bg-[#FCFAFF] p-4">
              <label
                htmlFor="custom-interval"
                className="mb-2 block text-[12px] font-semibold text-[#101B4D]"
              >
                Contribute every
              </label>

              <div className="flex items-center gap-3">
                <input
                  id="custom-interval"
                  type="text"
                  inputMode="numeric"
                  maxLength={3}
                  value={customDays === "0" ? "" : customDays}
                  onChange={handleCustomDaysChange}
                  placeholder="14"
                  aria-invalid={!customDaysValid}
                  aria-describedby="custom-interval-help"
                  className="h-12 w-24 rounded-xl border border-[#DDD5E8] bg-white px-3 text-center text-[16px] font-semibold text-[#101B4D] outline-none transition-colors placeholder:text-[#CBD5E1] focus:border-[#7B19E6] focus:ring-2 focus:ring-[#7B19E7]/10"
                />

                <span className="text-[13px] text-[#64748B]">
                  days
                </span>
              </div>

              <p
                id="custom-interval-help"
                className={cn(
                  "mt-2 text-[11px] leading-5",
                  customDaysError
                    ? "text-red-600"
                    : "text-[#94A3B8]"
                )}
              >
                {customDaysError ||
                  "Choose an interval between 2 and 365 days."}
              </p>
            </div>
          )}

          {/* Projection */}
          {selectedAmount > 0 && (
            <div className="mt-6 overflow-hidden rounded-2xl border border-[#E9E3F1] bg-[#FFF8FC]">
              <div className="flex items-start gap-3 p-4 sm:p-5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F6EEFF]">
                  <Sparkles className="h-[17px] w-[17px] text-[#7B19E6]" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-semibold text-[#101B4D]">
                    Your estimated savings
                  </p>

                  <p className="mt-1 text-[12px] leading-5 text-[#64748B]">
                    At this rate, you could contribute approximately:
                  </p>

                  <p className="mt-2 text-[25px] font-bold tracking-[-0.7px] text-[#7B19E6]">
                    {kes(projected)}
                  </p>

                  <p className="mt-1 text-[11px] leading-5 text-[#94A3B8]">
                    Over six months, based on a 180-day estimate.
                    Actual totals depend on your contribution schedule.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Helpful information */}
          <div className="mt-5 flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#94A3B8]" />

            <p className="text-[11px] leading-5 text-[#94A3B8]">
              Choose a schedule that works with your income. You will
              have an opportunity to review your plan before proceeding.
            </p>
          </div>

          {/* Continue */}
          <div className="mt-auto pt-8 sm:pt-10">
            <Button
              type="button"
              disabled={!isValid}
              onClick={goNext}
              className="w-full"
            >
              Continue
            </Button>

            {!amountIsValid && (
              <p className="mt-3 text-center text-[11px] text-[#94A3B8]">
                Enter at least {kes(MIN_CONTRIBUTION)} to continue.
              </p>
            )}
          </div>
        </div>
      </section>
    </OnboardingShell>
  );
}