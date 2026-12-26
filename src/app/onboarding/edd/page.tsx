
"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { useOnboardingDraft } from "@/store/onboarding";
import type { OnboardingStep } from "@/store/onboarding";

import { OnboardingShell } from "@/components/feature/onboarding/OnboardingShell";
import { Field } from "@/components/ui";

import { addDays, todayNairobi, weeksUntil } from "@/domain";

export default function EddPage() {
  const router = useRouter();

  const { edd: savedEdd, set } = useOnboardingDraft();

  const edd = savedEdd ?? "";

  const [error, setError] = useState("");

  const today = todayNairobi();
  const minDate = addDays(today, 1);
  const maxDate = addDays(today, 280);

  const weeks = useMemo(() => {
    if (!edd) return null;

    const calculatedWeeks = weeksUntil(edd, today);

    if (
      !Number.isFinite(calculatedWeeks) ||
      calculatedWeeks <= 0 ||
      calculatedWeeks > 40
    ) {
      return null;
    }

    return calculatedWeeks;
  }, [edd, today]);

  const handleDateChange = useCallback(
    (value: string) => {
      set({ edd: value });
      setError("");
    },
    [set],
  );

  const handleContinue = useCallback(() => {
    if (!edd) {
      setError("Please choose your expected delivery date.");
      return;
    }

    const calculatedWeeks = weeksUntil(edd, today);

    if (!Number.isFinite(calculatedWeeks)) {
      setError("Please choose a valid expected delivery date.");
      return;
    }

    if (calculatedWeeks <= 0) {
      setError("That date is in the past. Choose a future date.");
      return;
    }

    if (calculatedWeeks > 40) {
      setError("An expected delivery date is usually within 40 weeks.");
      return;
    }

    setError("");
    router.push("/onboarding/cover");
  }, [edd, router, today]);

  const completedSteps: OnboardingStep[] = [
    "stage",
    "welcome",
    "trimester",
    ...(edd ? ["edd" as const] : []),
  ];

  return (
    <OnboardingShell
      currentStep="edd"
      completedSteps={completedSteps}
      direction="forward"
      showBack
      onBack={() => router.push("/onboarding/trimester")}
    >
      <section className="flex flex-1 flex-col">
        <div className="mb-8">
          <h1 className="text-balance text-[25px] font-bold leading-[1.2] tracking-[-0.6px] text-[#101B4D] sm:text-[28px]">
            When is your expected delivery date (EDD)?
          </h1>

          <p className="mt-2 text-[14px] leading-6 text-[#64748B]">
            Select your expected delivery date to help us understand your
            preparation timeline.
          </p>
        </div>

        {/* Pregnancy timeline indicator */}
        <div className="mb-6 flex justify-center">
          <div className="relative">
            <svg
              className="h-48 w-48 -rotate-90 transform"
              viewBox="0 0 100 100"
              role="img"
              aria-label={
                weeks !== null
                  ? `${weeks} weeks remaining`
                  : "Choose your expected delivery date"
              }
            >
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="#E5E7EB"
                strokeWidth="8"
                fill="none"
              />

              {weeks !== null && (
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="url(#ring-gradient)"
                  strokeWidth="8"
                  fill="none"
                  strokeDasharray="251.2"
                  strokeDashoffset={251.2 - (251.2 * weeks) / 40}
                  strokeLinecap="round"
                  className="transition-all duration-700 ease-[cubic-bezier(.2,.9,.3,1.2)]"
                />
              )}

              <defs>
                <linearGradient
                  id="ring-gradient"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <stop offset="0%" stopColor="#7B19E6" />
                  <stop offset="100%" stopColor="#E92B86" />
                </linearGradient>
              </defs>
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[11px] font-bold text-[#7B19E6]">
                {weeks !== null ? weeks : "—"} weeks
              </span>

              <span className="text-[10px] text-[#64748B]">
                to prepare
              </span>
            </div>
          </div>
        </div>

        {/* Expected delivery date */}
        <Field
          id="edd-date"
          label="Expected delivery date"
          type="date"
          min={minDate}
          max={maxDate}
          value={edd}
          onChange={(event) => handleDateChange(event.target.value)}
          error={error}
        />

        <div className="mt-4 rounded-xl border border-[#E9E3F1] bg-[#FFF0F7] px-4 py-3.5">
          <p className="text-[12px] leading-5 text-[#64748B]">
            You can update this later if your date changes.
          </p>
        </div>

        <div className="mt-8">
          <button
            type="button"
            onClick={handleContinue}
            disabled={!edd}
            className="flex min-h-[54px] w-full items-center justify-center rounded-xl bg-[#7B19E6] px-6 py-3.5 text-[14px] font-semibold text-white shadow-[0_8px_20px_rgba(123,25,230,0.18)] transition-all hover:bg-[#6814C7] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#7B19E6]/20 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-[#D8C7EB] disabled:shadow-none"
          >
            Continue
          </button>
        </div>
      </section>
    </OnboardingShell>
  );
}