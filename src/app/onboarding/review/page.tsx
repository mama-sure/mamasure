
"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";

import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Heart,
  Hospital,
  Info,
  Pencil,
  ShieldCheck,
  Sparkles,
  Wallet,
  AlertCircle,
  Loader2,
} from "lucide-react";

import { useOnboardingDraft } from "@/store/onboarding";
import { OnboardingShell } from "@/components/feature/onboarding/OnboardingShell";
import { Button, cn } from "@/components/ui";

import {
  plansApi,
  type PlanCreateBody,
} from "@/lib/api/client";

import { DISCLAIMERS } from "@/content/disclaimers";

import {
  kes,
  unitLabel,
  projectedTotal,
  periodCount,
  todayNairobi,
} from "@/domain";

/* -------------------------------------------------------------------------- */
/* HELPERS                                                                     */
/* -------------------------------------------------------------------------- */

type PlanRequestSnapshot = Omit<PlanCreateBody, "idempotency_key">;

function fmtDate(value: string): string {
  const [year, month, day] = value.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function isValidPlanSnapshot(
  value: unknown,
): value is PlanRequestSnapshot {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    (candidate.strategy === "CONTRIBUTION_BASED" ||
      candidate.strategy === "GOAL_BASED") &&
    (candidate.frequency === "Daily" ||
      candidate.frequency === "Weekly" ||
      candidate.frequency === "Monthly" ||
      candidate.frequency === "Custom") &&
    typeof candidate.contribution_amount === "number" &&
    Number.isFinite(candidate.contribution_amount) &&
    candidate.contribution_amount >= 200 &&
    (candidate.target_date === undefined ||
      typeof candidate.target_date === "string") &&
    (candidate.edd === undefined ||
      typeof candidate.edd === "string") &&
    (candidate.facility_id === undefined ||
      typeof candidate.facility_id === "string")
  );
}

/* -------------------------------------------------------------------------- */
/* PAGE                                                                        */
/* -------------------------------------------------------------------------- */

export default function ReviewPage() {
  const router = useRouter();

  const {
    contribution,
    frequency,
    customIntervalDays,
    targetDate,
    edd,
    healthCover,
    facilityId,
    stage,
    strategy,
    planId,
    planIdempotencyKey,
    planRequestSnapshot,
    set,
  } = useOnboardingDraft();

  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState("");

  // Prevents duplicate submissions before React updates the button state.
  const isSubmittingRef = useRef(false);

  // Do not silently invent a contribution or frequency.
  const selectedContribution = contribution ?? 0;
  const selectedFrequency = frequency ?? "Not selected";

  const isPregnant = stage === "pregnant";

  const intervalDays =
    frequency === "Custom" ? customIntervalDays : undefined;

  const contributionDescription = frequency
    ? unitLabel(frequency, customIntervalDays)
    : "frequency not selected";

  const projected = useMemo(() => {
    if (!contribution || !frequency) {
      return 0;
    }

    const today = todayNairobi();

    const draft = {
      stage,
      contribution,
      frequency,
      customIntervalDays,
      targetDate,
      edd,
    } as Parameters<typeof projectedTotal>[0];

    return targetDate
      ? projectedTotal(draft, today)
      : Math.round(
          (contribution * 360) /
            (frequency === "Daily"
              ? 1
              : frequency === "Weekly"
                ? 7
                : frequency === "Monthly"
                  ? 30
                  : customIntervalDays || 14),
        );
  }, [
    contribution,
    frequency,
    customIntervalDays,
    targetDate,
    edd,
    stage,
  ]);

  const contributionPeriods = useMemo(() => {
    if (!targetDate || !contribution || !frequency) {
      return null;
    }

    return periodCount(
      {
        stage,
        contribution,
        frequency,
        customIntervalDays,
        targetDate,
        edd,
      } as Parameters<typeof periodCount>[0],
      todayNairobi(),
    );
  }, [
    targetDate,
    contribution,
    frequency,
    customIntervalDays,
    edd,
    stage,
  ]);

  const stageLabel =
    stage === "preparing"
      ? "Preparing for pregnancy"
      : stage === "pregnant"
        ? "Currently pregnant"
        : "After delivery";

  const coverLabel =
    healthCover === "YES"
      ? "I have health cover"
      : healthCover === "NO"
        ? "I don't have health cover"
        : "I'm not sure yet";

  const facilityLabel = facilityId
    ? "Facility selected"
    : "Not selected yet";

  /* ------------------------------------------------------------------------ */
  /* CREATE / RECOVER PLAN                                                     */
  /* ------------------------------------------------------------------------ */

  const handleCreate = useCallback(async () => {
    if (isSubmittingRef.current) {
      return;
    }

    setError("");

    if (
      !strategy ||
      (strategy !== "CONTRIBUTION_BASED" &&
        strategy !== "GOAL_BASED")
    ) {
      setError("Please select your savings strategy before continuing.");
      return;
    }

    if (
      !frequency ||
      !["Daily", "Weekly", "Monthly", "Custom"].includes(frequency)
    ) {
      setError("Please select your contribution frequency before continuing.");
      return;
    }

    if (
      contribution === null ||
      !Number.isFinite(contribution) ||
      contribution < 200
    ) {
      setError(
        "Your first contribution must be at least KES 200. Please update your contribution amount.",
      );
      return;
    }

    if (
      frequency === "Custom" &&
      (!Number.isFinite(customIntervalDays) ||
        customIntervalDays < 1)
    ) {
      setError("Please select a valid custom contribution interval.");
      return;
    }

    const requestData: PlanRequestSnapshot = {
      strategy,
      contribution_amount: contribution,
      frequency,
      ...(targetDate ? { target_date: targetDate } : {}),
      ...(edd ? { edd } : {}),
      ...(facilityId ? { facility_id: facilityId } : {}),
    };

    const requestSnapshot = JSON.stringify(requestData);

    isSubmittingRef.current = true;
    setIsCreating(true);

    try {
      /*
       * CASE 1:
       * A plan ID is already saved.
       * Verify that it still exists before proceeding.
       */
      if (planId) {
        if (planRequestSnapshot !== requestSnapshot) {
          setError(
            "Your existing plan was created using different details. We must resolve that plan before creating another one. Your existing plan has not been changed.",
          );
          return;
        }

        const existingPlan = await plansApi.get(planId);

        if (!existingPlan?.id || existingPlan.id !== planId) {
          throw new Error(
            "We couldn't verify your existing plan. Please try again.",
          );
        }

        router.push("/onboarding/protect");
        return;
      }

      /*
       * CASE 2:
       * A previous creation request may have succeeded, but its response
       * was lost before the plan ID could be saved.
       *
       * Re-submit the ORIGINAL payload with the ORIGINAL idempotency key.
       * The backend will return the original plan instead of creating
       * a duplicate.
       */
      if (planRequestSnapshot || planIdempotencyKey) {
        if (!planRequestSnapshot || !planIdempotencyKey) {
          throw new Error(
            "An earlier plan request could not be safely recovered. Please contact support before attempting to create another plan.",
          );
        }

        let previousRequest: unknown;

        try {
          previousRequest = JSON.parse(planRequestSnapshot);
        } catch {
          throw new Error(
            "Your previous plan request could not be read safely. Please contact support before creating another plan.",
          );
        }

        if (!isValidPlanSnapshot(previousRequest)) {
          throw new Error(
            "Your previous plan request is incomplete or invalid. Please contact support before creating another plan.",
          );
        }

        const recoveredPlan = await plansApi.create({
          ...previousRequest,
          idempotency_key: planIdempotencyKey,
        });

        if (!recoveredPlan?.id) {
          throw new Error(
            "We couldn't recover your previous plan. Please try again.",
          );
        }

        // Persist the recovered plan ID immediately.
        set({
          planId: recoveredPlan.id,
          planIdempotencyKey,
          planRequestSnapshot,
        });

        if (planRequestSnapshot !== requestSnapshot) {
          setError(
            "We recovered your previously created plan. Your current selections are different from that plan, so we have not created another one. Please resolve the existing plan before proceeding.",
          );
          return;
        }

        router.push("/onboarding/protect");
        return;
      }

      /*
       * CASE 3:
       * No existing plan or unresolved request.
       * Create a new request with a stable idempotency key.
       */
      const idempotencyKey = crypto.randomUUID();

      // Save the key and exact request BEFORE calling the backend.
      // This allows safe recovery if the response is lost.
      set({
        planIdempotencyKey: idempotencyKey,
        planRequestSnapshot: requestSnapshot,
      });

      const payload: PlanCreateBody = {
        ...requestData,
        idempotency_key: idempotencyKey,
      };

      const createdPlan = await plansApi.create(payload);

      if (!createdPlan?.id) {
        throw new Error(
          "The plan creation response did not contain a valid plan ID. Please retry so we can safely recover the request.",
        );
      }

      // Save the backend's actual plan ID before navigating.
      set({
        planId: createdPlan.id,
        planIdempotencyKey: idempotencyKey,
        planRequestSnapshot: requestSnapshot,
      });

      router.push("/onboarding/protect");
    } catch (err: unknown) {
      console.error("Unable to create or recover MamaSure plan:", err);

      setError(
        err instanceof Error
          ? err.message
          : "We couldn't create your plan right now. Please try again.",
      );
    } finally {
      isSubmittingRef.current = false;
      setIsCreating(false);
    }
  }, [
    strategy,
    frequency,
    contribution,
    customIntervalDays,
    targetDate,
    edd,
    facilityId,
    planId,
    planIdempotencyKey,
    planRequestSnapshot,
    set,
    router,
  ]);

  return (
    <OnboardingShell
      currentStep="review"
      completedSteps={[
        "stage",
        "strategy",
        "frequency",
        "target-date",
        "review",
      ]}
      direction="forward"
      showBack
      onBack={() => router.push("/onboarding/target-date")}
    >
      <section className="flex flex-1 flex-col">
        <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col">

          {/* Introduction */}
          <div className="mb-7 sm:mb-9">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F6EEFF]">
              <ShieldCheck
                className="h-6 w-6 text-[#7B19E6]"
                strokeWidth={1.8}
              />
            </div>

            <p className="mb-2 text-[11px] font-bold uppercase tracking-[1.5px] text-[#7B19E6]">
              Almost there
            </p>

            <h1 className="max-w-xl text-balance text-[27px] font-bold leading-[1.18] tracking-[-0.8px] text-[#101B4D] sm:text-[34px] sm:leading-[1.2]">
              Let&apos;s make sure everything looks right.
            </h1>

            <p className="mt-3 max-w-xl text-[14px] leading-6 text-[#64748B] sm:text-[15px] sm:leading-7">
              Here&apos;s your MamaSure plan at a glance. Review your
              choices and make any changes before we create it.
            </p>
          </div>

          {/* Main savings summary */}
          <div className="relative mb-5 overflow-hidden rounded-[24px] bg-[#7B19E6] p-5 text-white shadow-[0_14px_35px_-20px_rgba(123,25,230,0.55)] sm:p-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-white/10 blur-2xl"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-12 h-48 w-48 rounded-full bg-[#E92B86]/20 blur-2xl"
            />

            <div className="relative">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
                    <Wallet className="h-4 w-4 text-white" />
                  </div>

                  <span className="text-[12px] font-semibold text-white/85">
                    Your projected savings
                  </span>
                </div>

                <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white">
                  ESTIMATE
                </span>
              </div>

              <p className="mt-5 text-[34px] font-bold tracking-[-1.2px] sm:text-[42px]">
                {kes(projected)}
              </p>

              <p className="mt-1 text-[12px] leading-5 text-white/75">
                {targetDate
                  ? `Estimated contributions by ${fmtDate(targetDate)}`
                  : "Estimated contributions over 12 months"}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/15 pt-4">
                <div className="flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-2">
                  <CheckCircle2 className="h-3.5 w-3.5" />

                  <span className="text-[11px] font-medium">
                    Your contribution plan
                  </span>
                </div>

                {contributionPeriods !== null && (
                  <div className="flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-2">
                    <Clock3 className="h-3.5 w-3.5" />

                    <span className="text-[11px] font-medium">
                      {contributionPeriods} contributions
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Contribution details */}
          <div className="mb-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[14px] font-bold text-[#101B4D]">
                Your savings plan
              </h2>

              <span className="text-[11px] text-[#94A3B8]">
                2 details
              </span>
            </div>

            <div className="overflow-hidden rounded-[20px] border border-[#E9E3F1] bg-white">
              <ReviewRow
                icon={<Wallet className="h-[18px] w-[18px]" />}
                label="Contribution amount"
                value={kes(selectedContribution)}
                description={`You contribute ${kes(selectedContribution)} ${contributionDescription}.`}
                onEdit={() => router.push("/onboarding/frequency")}
                isFirst
              />

              <div className="mx-4 h-px bg-[#F0EDF4]" />

              <ReviewRow
                icon={<Clock3 className="h-[18px] w-[18px]" />}
                label="Contribution frequency"
                value={selectedFrequency}
                description={
                  frequency === "Custom"
                    ? `Every ${intervalDays ?? "—"} days`
                    : frequency
                      ? `Your contributions are ${frequency.toLowerCase()}.`
                      : "Please select a contribution frequency."
                }
                onEdit={() => router.push("/onboarding/frequency")}
              />
            </div>
          </div>

          {/* Timeline */}
          <div className="mb-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[14px] font-bold text-[#101B4D]">
                Your timeline
              </h2>

              <span className="text-[11px] text-[#94A3B8]">
                1 detail
              </span>
            </div>

            <div className="overflow-hidden rounded-[20px] border border-[#E9E3F1] bg-white">
              <ReviewRow
                icon={<CalendarDays className="h-[18px] w-[18px]" />}
                label="Target date"
                value={
                  targetDate
                    ? fmtDate(targetDate)
                    : "I'll decide later"
                }
                description={
                  targetDate
                    ? "Your preferred savings deadline."
                    : "You can choose a target date later."
                }
                onEdit={() => router.push("/onboarding/target-date")}
                isFirst
              />

              {isPregnant && edd && (
                <>
                  <div className="mx-4 h-px bg-[#F0EDF4]" />

                  <ReviewRow
                    icon={<Heart className="h-[18px] w-[18px]" />}
                    label="Estimated delivery date"
                    value={fmtDate(edd)}
                    description="Your expected delivery date."
                    onEdit={() => router.push("/onboarding/edd")}
                  />
                </>
              )}
            </div>
          </div>

          {/* Personal and care details */}
          <div className="mb-5">
            <div className="mb-3">
              <h2 className="text-[14px] font-bold text-[#101B4D]">
                Your care preferences
              </h2>
            </div>

            <div className="overflow-hidden rounded-[20px] border border-[#E9E3F1] bg-white">
              <ReviewRow
                icon={<Heart className="h-[18px] w-[18px]" />}
                label="Your journey"
                value={stageLabel}
                description="The stage of your maternity journey."
                onEdit={() => router.push("/onboarding/stage")}
                isFirst
              />

              <div className="mx-4 h-px bg-[#F0EDF4]" />

              <ReviewRow
                icon={<ShieldCheck className="h-[18px] w-[18px]" />}
                label="Health cover"
                value={coverLabel}
                description="Your current health insurance position."
                onEdit={() => router.push("/onboarding/cover")}
              />

              <div className="mx-4 h-px bg-[#F0EDF4]" />

              <ReviewRow
                icon={<Hospital className="h-[18px] w-[18px]" />}
                label="Preferred facility"
                value={facilityLabel}
                description={
                  facilityId
                    ? "Your selected care facility."
                    : "You can choose a facility later."
                }
                onEdit={() => router.push("/onboarding/hospital")}
              />
            </div>
          </div>

          {/* Contextual reassurance */}
          <div className="mb-5 flex items-start gap-3 rounded-2xl border border-[#F0E4F7] bg-[#FBF8FF] p-4 sm:p-5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white">
              <Sparkles className="h-[18px] w-[18px] text-[#7B19E6]" />
            </div>

            <div>
              <p className="text-[13px] font-semibold text-[#101B4D]">
                {healthCover === "YES"
                  ? "Prepare for costs beyond your cover"
                  : healthCover === "NO"
                    ? "Build your financial preparation"
                    : "A little preparation goes a long way"}
              </p>

              <p className="mt-1 text-[12px] leading-5 text-[#64748B]">
                {healthCover === "YES"
                  ? "Your savings plan can help you prepare for maternity expenses that may not be covered by your insurance."
                  : healthCover === "NO"
                    ? "Your plan helps you build funds towards maternity-related expenses at a pace that works for you."
                    : "Your savings plan gives you a starting point while you explore your healthcare and insurance options."}
              </p>
            </div>
          </div>

          {/* Disclaimer */}
          <div className="mb-5 flex items-start gap-2.5 px-1">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />

            <p className="text-[10px] leading-[1.7] text-[#94A3B8]">
              {DISCLAIMERS.costFigures}
            </p>
          </div>

          {/* API error */}
          {error && (
            <div
              role="alert"
              aria-live="polite"
              className="mb-4 flex items-start gap-2.5 rounded-xl border border-[#F5C6DC] bg-[#FFF7FB] p-4"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#BA1A1A]" />

              <div>
                <p className="text-[12px] font-semibold text-[#BA1A1A]">
                  We couldn&apos;t create your plan
                </p>

                <p className="mt-1 text-[12px] leading-5 text-[#64748B]">
                  {error}
                </p>
              </div>
            </div>
          )}

          {/* Final action */}
          <div className="mt-auto border-t border-[#F0EDF4] pt-5 sm:pt-6">
            <Button
              type="button"
              onClick={handleCreate}
              disabled={isCreating}
              className="flex min-h-[54px] w-full items-center justify-center gap-2"
            >
              {isCreating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating your plan...
                </>
              ) : (
                <>
                  Create my plan
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>

            <p className="mt-3 text-center text-[11px] leading-5 text-[#94A3B8]">
              You can review your plan details before proceeding.
            </p>
          </div>
        </div>
      </section>
    </OnboardingShell>
  );
}

/* -------------------------------------------------------------------------- */
/* REUSABLE REVIEW ROW                                                         */
/* -------------------------------------------------------------------------- */

function ReviewRow({
  icon,
  label,
  value,
  description,
  onEdit,
  isFirst = false,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  description: string;
  onEdit: () => void;
  isFirst?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 px-4 py-4 sm:px-5",
        !isFirst && "border-t-0",
      )}
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F6EEFF] text-[#7B19E6]">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-medium text-[#94A3B8]">
          {label}
        </p>

        <p className="mt-1 break-words text-[14px] font-bold leading-5 text-[#101B4D]">
          {value}
        </p>

        <p className="mt-1 text-[11px] leading-5 text-[#64748B]">
          {description}
        </p>
      </div>

      <button
        type="button"
        onClick={onEdit}
        aria-label={`Edit ${label}`}
        className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-2 text-[11px] font-semibold text-[#7B19E6] transition-colors hover:bg-[#F6EEFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7B19E6]"
      >
        <Pencil className="h-3 w-3" />
        Edit
      </button>
    </div>
  );
}