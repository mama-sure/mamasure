"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useCallback } from "react";
import {
  CalendarDays,
  Clock3,
  Check,
  ArrowRight,
  Info,
  Sparkles,
  TrendingUp,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";

import { useOnboardingDraft } from "@/store/onboarding";
import { OnboardingShell } from "@/components/feature/onboarding/OnboardingShell";
import { Field } from "@/components/ui";
import { Button, cn } from "@/components/ui";

import {
  addDays,
  todayNairobi,
  validateTargetDate,
  suggestTargetDate,
  fmtDate,
  paceWarning,
  fixLowerContribution,
  projectedTotal,
  periodCount,
  unitLabel,
  kes,
} from "@/domain";

type Mode = "set" | "later";

type TargetDateDraft = Parameters<typeof validateTargetDate>[0];

export default function TargetDatePage() {
  const router = useRouter();

  const {
    stage,
    edd,
    contribution,
    frequency,
    customIntervalDays,
    targetDate,
    set,
  } = useOnboardingDraft();

  const today = todayNairobi();
  const pregnant = stage === "pregnant";

  const minDate = addDays(today, 7);
  const maxDate = addDays(today, 420);

  const [mode, setMode] = useState<Mode>(
    targetDate ? "set" : "later",
  );

  const [manualDate, setManualDate] = useState(targetDate || "");

  const selectedContribution = contribution ?? 1000;
  const selectedFrequency = frequency || "Weekly";

  const contributionLabel = unitLabel(
    selectedFrequency,
    customIntervalDays,
  );

  // A complete PlanDraft requires a valid onboarding stage.
  // Keep the draft unavailable until that required value exists.
  const draft = useMemo<TargetDateDraft | null>(() => {
    if (!stage) return null;

    return {
      stage,
      contribution: selectedContribution,
      frequency: selectedFrequency,
      customIntervalDays,
      targetDate: manualDate || null,
      edd,
    };
  }, [
    stage,
    selectedContribution,
    selectedFrequency,
    customIntervalDays,
    manualDate,
    edd,
  ]);

  // Validate only when the required plan information is available.
  const validation = useMemo(
    () => (draft ? validateTargetDate(draft, today) : null),
    [draft, today],
  );

  // Identify whether the selected contribution pace is sufficient.
  const warning = useMemo(() => {
    if (!manualDate || !draft || !validation?.ok) return null;

    return paceWarning(draft, today);
  }, [draft, manualDate, validation, today]);

  // Show the projected savings by the selected target date.
  const projection = useMemo(() => {
    if (!manualDate || !draft || !validation?.ok) return null;

    return {
      periods: periodCount(draft, today),
      total: projectedTotal(draft, today),
    };
  }, [draft, manualDate, validation, today]);

  // fixLowerContribution requires the complete PlanDraft.
  const suggestedContribution = useMemo(() => {
    if (!draft) return selectedContribution;

    return fixLowerContribution(draft);
  }, [draft, selectedContribution]);

  const handleSetMode = useCallback(() => {
    setMode("set");
  }, []);

  const handleLaterMode = useCallback(() => {
    setMode("later");
    setManualDate("");
    set({ targetDate: null });
  }, [set]);

  const handleDateChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value;

      setManualDate(value);
      set({ targetDate: value || null });
    },
    [set],
  );

  const handleSuggestedDate = useCallback(() => {
    const suggested = suggestTargetDate(
      edd || today,
      today,
    );

    setManualDate(suggested);
    set({ targetDate: suggested });
  }, [edd, today, set]);

  const handleLowerContribution = useCallback(() => {
    set({ contribution: suggestedContribution });
  }, [suggestedContribution, set]);

  const isValid =
    !!stage &&
    (mode === "later" ||
      (!!manualDate && !!validation?.ok));

  const goNext = useCallback(() => {
    if (!isValid) return;

    set({
      targetDate: mode === "later" ? null : manualDate,
    });

    router.push("/onboarding/review");
  }, [isValid, mode, manualDate, router, set]);

  return (
    <OnboardingShell
      currentStep="target-date"
      completedSteps={[
        "stage",
        "strategy",
        "frequency",
        ...(isValid ? ["target-date"] : []),
      ]}
      direction="forward"
      showBack
      onBack={() => router.push("/onboarding/frequency")}
    >
      <section className="flex flex-1 flex-col">
        <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col">
          {/* Page introduction */}
          <div className="mb-7 sm:mb-9">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F6EEFF]">
              <CalendarDays
                className="h-6 w-6 text-[#7B19E6]"
                strokeWidth={1.8}
              />
            </div>

            <p className="mb-2 text-[11px] font-bold uppercase tracking-[1.5px] text-[#7B19E6]">
              Your savings timeline
            </p>

            <h1 className="max-w-xl text-balance text-[27px] font-bold leading-[1.18] tracking-[-0.8px] text-[#101B4D] sm:text-[34px] sm:leading-[1.2]">
              When would you like your savings ready?
            </h1>

            <p className="mt-3 max-w-xl text-[14px] leading-6 text-[#64748B] sm:text-[15px] sm:leading-7">
              Choose when you want to reach your savings goal.
              We&apos;ll use this date to help you understand how your
              contributions can add up.
            </p>
          </div>

          {/* Selection options */}
          <div className="space-y-3">
            {/* Set a date */}
            <button
              type="button"
              onClick={handleSetMode}
              aria-pressed={mode === "set"}
              className={cn(
                "w-full rounded-[20px] border-2 p-4 text-left transition-all duration-200 sm:p-5",
                "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#7B19E6]/15",
                mode === "set"
                  ? "border-[#7B19E6] bg-[#FBF8FF] shadow-[0_8px_25px_-18px_rgba(123,25,230,0.5)]"
                  : "border-[#E9E3F1] bg-white hover:border-[#CBB8E5]",
              )}
            >
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
                    mode === "set"
                      ? "bg-[#F0E5FF] text-[#7B19E6]"
                      : "bg-[#F7F5FA] text-[#64748B]",
                  )}
                >
                  <CalendarDays className="h-5 w-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-[14px] font-bold text-[#101B4D] sm:text-[15px]">
                      I have a target date
                    </h2>

                    <span
                      className={cn(
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                        mode === "set"
                          ? "border-[#7B19E6] bg-[#7B19E6] text-white"
                          : "border-[#D8D2E0] bg-white",
                      )}
                    >
                      {mode === "set" && (
                        <Check className="h-3 w-3" strokeWidth={3} />
                      )}
                    </span>
                  </div>

                  <p className="mt-1 text-[12px] leading-5 text-[#64748B] sm:text-[13px]">
                    Choose a date you&apos;d like your savings to be ready.
                  </p>
                </div>
              </div>
            </button>

            {/* Date selection */}
            {mode === "set" && (
              <div className="rounded-[20px] border border-[#E9E3F1] bg-white p-4 sm:p-5">
                <div className="mb-4">
                  <p className="text-[13px] font-bold text-[#101B4D]">
                    Select your target date
                  </p>

                  <p className="mt-1 text-[12px] leading-5 text-[#64748B]">
                    Pick a date at least one week from today.
                  </p>
                </div>

                <Field
                  id="target-date"
                  label="Target date"
                  type="date"
                  min={minDate}
                  max={maxDate}
                  value={manualDate}
                  onChange={handleDateChange}
                  error={
                    manualDate && validation && !validation.ok
                      ? validation.message
                      : undefined
                  }
                />

                {/* Invalid date recommendation */}
                {manualDate && validation && !validation.ok && (
                  <div className="mt-4 rounded-xl border border-[#F5D6E5] bg-[#FFF7FB] p-4">
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#BA1A1A]" />

                      <div className="min-w-0">
                        <p className="text-[12px] font-semibold text-[#101B4D]">
                          Let&apos;s adjust your timeline
                        </p>

                        <p className="mt-1 text-[12px] leading-5 text-[#64748B]">
                          {validation.message}
                        </p>

                        <button
                          type="button"
                          onClick={handleSuggestedDate}
                          className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-bold text-[#7B19E6] hover:underline"
                        >
                          Use suggested date
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Contribution pace warning */}
                {warning && (
                  <div className="mt-4 rounded-xl border border-[#F5D6E5] bg-[#FFF7FB] p-4">
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#BA1A1A]" />

                      <div className="min-w-0">
                        <p className="text-[12px] font-bold text-[#101B4D]">
                          {warning.title}
                        </p>

                        <p className="mt-1 text-[12px] leading-5 text-[#64748B]">
                          {warning.body}
                        </p>

                        <button
                          type="button"
                          onClick={handleLowerContribution}
                          className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-bold text-[#7B19E6] hover:underline"
                        >
                          Adjust contribution
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>

                        <p className="mt-1 text-[11px] text-[#64748B]">
                          Suggested amount:{" "}
                          <span className="font-semibold text-[#101B4D]">
                            {kes(suggestedContribution)}
                          </span>{" "}
                          {contributionLabel}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Savings projection */}
                {validation?.ok && projection && (
                  <div className="mt-4 overflow-hidden rounded-xl border border-[#D9EDE4] bg-[#F4FBF7]">
                    <div className="flex items-center gap-2 border-b border-[#D9EDE4] px-4 py-3">
                      <TrendingUp className="h-4 w-4 text-[#16804A]" />

                      <p className="text-[12px] font-bold text-[#12623D]">
                        Your estimated savings
                      </p>
                    </div>

                    <div className="p-4">
                      <p className="text-[12px] leading-5 text-[#64748B]">
                        Based on your current contribution plan, you
                        could have:
                      </p>

                      <p className="mt-2 text-[27px] font-bold tracking-tight text-[#12623D] sm:text-[30px]">
                        {kes(projection.total)}
                      </p>

                      <p className="mt-1 text-[12px] leading-5 text-[#64748B]">
                        By {fmtDate(manualDate)}
                      </p>

                      <div className="mt-4 flex items-center gap-2 rounded-lg bg-white/80 px-3 py-2.5">
                        <Sparkles className="h-4 w-4 shrink-0 text-[#16804A]" />

                        <p className="text-[11px] leading-5 text-[#12623D]">
                          That&apos;s approximately {projection.periods}{" "}
                          contribution periods at{" "}
                          {kes(selectedContribution)} {contributionLabel}.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <p className="mt-3 flex items-start gap-2 text-[11px] leading-5 text-[#94A3B8]">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />

                  This is an estimate based on your current contribution
                  plan, not a guaranteed savings balance.
                </p>
              </div>
            )}

            {/* Decide later */}
            <button
              type="button"
              onClick={handleLaterMode}
              aria-pressed={mode === "later"}
              className={cn(
                "w-full rounded-[20px] border-2 p-4 text-left transition-all duration-200 sm:p-5",
                "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#7B19E6]/15",
                mode === "later"
                  ? "border-[#7B19E6] bg-[#FBF8FF] shadow-[0_8px_25px_-18px_rgba(123,25,230,0.5)]"
                  : "border-[#E9E3F1] bg-white hover:border-[#CBB8E5]",
              )}
            >
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
                    mode === "later"
                      ? "bg-[#F0E5FF] text-[#7B19E6]"
                      : "bg-[#F7F5FA] text-[#64748B]",
                  )}
                >
                  <Clock3 className="h-5 w-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-[14px] font-bold text-[#101B4D] sm:text-[15px]">
                      I&apos;ll decide later
                    </h2>

                    <span
                      className={cn(
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                        mode === "later"
                          ? "border-[#7B19E6] bg-[#7B19E6] text-white"
                          : "border-[#D8D2E0] bg-white",
                      )}
                    >
                      {mode === "later" && (
                        <Check className="h-3 w-3" strokeWidth={3} />
                      )}
                    </span>
                  </div>

                  <p className="mt-1 text-[12px] leading-5 text-[#64748B] sm:text-[13px]">
                    Continue without setting a date. You can add one
                    when you&apos;re ready.
                  </p>
                </div>
              </div>
            </button>
          </div>

          {/* Reassurance */}
          {mode === "later" && (
            <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#E9E3F1] bg-[#F8F6FB] p-4 sm:p-5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white">
                <ShieldCheck className="h-[18px] w-[18px] text-[#7B19E6]" />
              </div>

              <div>
                <p className="text-[13px] font-semibold text-[#101B4D]">
                  No pressure to decide now
                </p>

                <p className="mt-1 text-[12px] leading-5 text-[#64748B]">
                  Your contribution plan is already in place. You can
                  set a target date later as your plans become clearer.
                </p>

                {pregnant && edd && (
                  <p className="mt-2 text-[12px] leading-5 text-[#64748B]">
                    Your estimated delivery date is{" "}
                    <span className="font-semibold text-[#101B4D]">
                      {fmtDate(edd)}
                    </span>
                    . We&apos;ll use it to help guide your planning.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Bottom action */}
          <div className="mt-auto pt-8 sm:pt-10">
            <Button
              type="button"
              disabled={!isValid}
              onClick={goNext}
              className="w-full"
            >
              <span>Continue</span>
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>

            <p className="mt-3 text-center text-[11px] leading-5 text-[#94A3B8]">
              You can review your plan before confirming.
            </p>
          </div>
        </div>
      </section>
    </OnboardingShell>
  );
}