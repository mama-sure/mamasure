
"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  Check,
  FileText,
  Info,
  ShieldCheck,
} from "lucide-react";

import { useOnboardingDraft } from "@/store/onboarding";
import { OnboardingShell } from "@/components/feature/onboarding/OnboardingShell";
import { Button, Switch } from "@/components/ui";

import { coverApi } from "@/lib/api/client";
import type { ApiError, CoverStatusResponse } from "@/lib/api";

import { UNDERWRITERS } from "@/content/trust";
import { DISCLAIMERS } from "@/content/disclaimers";

import { weeksUntil, todayNairobi } from "@/domain";

const PAY_ROUTE = "/onboarding/pay";
const REVIEW_ROUTE = "/onboarding/review";

function isAlreadyEnrolledError(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }

  return (error as ApiError).code === "ALREADY_ENROLLED";
}

function isValidActiveEnrolment(
  response: CoverStatusResponse,
): response is CoverStatusResponse & {
  enrolled: true;
  enrolment_id: string;
  status: "ACTIVE";
  underwriter: string;
} {
  return (
    response.enrolled === true &&
    response.status === "ACTIVE" &&
    typeof response.enrolment_id === "string" &&
    response.enrolment_id.trim().length > 0 &&
    typeof response.underwriter === "string" &&
    response.underwriter.trim().length > 0
  );
}

export default function ProtectPage() {
  const router = useRouter();

  const {
    edd,
    stage,
    planId,
    underwriterId,
    keyFactsAccepted,
    coverEnrolmentId,
    coverDecision,
    set,
  } = useOnboardingDraft();

  const [keyFacts, setKeyFacts] = useState(keyFactsAccepted);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const selectedUnderwriter = underwriterId ?? null;

  const today = todayNairobi();

  const coverUnavailable =
    stage === "pregnant" &&
    !!edd &&
    weeksUntil(edd, today) < 4;

  const canAddCover =
    !!planId &&
    !!selectedUnderwriter &&
    keyFacts &&
    !coverUnavailable &&
    !isSubmitting;

  const handleSelectUnderwriter = useCallback(
    (id: string) => {
      set({ underwriterId: id });
      setSubmitError(null);
    },
    [set],
  );

  /**
   * Recover an enrolment when the original POST may have succeeded
   * but its response was lost.
   *
   * Only an ACTIVE enrolment with a valid ID and underwriter is accepted.
   */
  const recoverExistingEnrolment = useCallback(async () => {
    const status = await coverApi.status();

    if (!isValidActiveEnrolment(status)) {
      if (
        status.enrolled &&
        status.status === "CANCELLED"
      ) {
        throw new Error(
          "Your previous protection enrolment has been cancelled. Please contact support before trying again.",
        );
      }

      throw new Error(
        "We couldn't confirm an active protection enrolment. Please try again or continue without cover.",
      );
    }

    set({
      underwriterId: status.underwriter,
      keyFactsAccepted: true,
      coverEnrolmentId: status.enrolment_id,
      coverDecision: "ENROLLED",
    });

    return status;
  }, [set]);

  const handleAddCover = useCallback(async () => {
    if (isSubmitting) return;

    if (!planId) {
      setSubmitError(
        "Your savings plan could not be found. Please return to the review step and try again.",
      );
      return;
    }

    // Never create another enrolment when one is already saved.
    if (coverEnrolmentId && coverDecision === "ENROLLED") {
      router.push(PAY_ROUTE);
      return;
    }

    if (!canAddCover || !selectedUnderwriter) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      try {
        const response = await coverApi.enrol({
          plan_id: planId,
          underwriter_id: selectedUnderwriter,
          key_facts_accepted: true,
        });

        if (
          !response.enrolment_id ||
          !response.enrolment_id.trim()
        ) {
          throw new Error(
            "The cover enrolment response was incomplete.",
          );
        }

        set({
          underwriterId:
            response.underwriter_id || selectedUnderwriter,
          keyFactsAccepted: true,
          coverEnrolmentId: response.enrolment_id,
          coverDecision: "ENROLLED",
        });
      } catch (error) {
        // Only this exact backend error triggers recovery.
        if (!isAlreadyEnrolledError(error)) {
          throw error;
        }

        await recoverExistingEnrolment();
      }

      router.push(PAY_ROUTE);
    } catch (error) {
      console.error(
        "Unable to enrol in optional cover:",
        error,
      );

      setSubmitError(
        error instanceof Error &&
          error.message.includes("cancelled")
          ? error.message
          : "We couldn't confirm your protection enrolment. Please try again, or continue without cover. Your savings plan is not affected.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [
    isSubmitting,
    planId,
    coverEnrolmentId,
    coverDecision,
    canAddCover,
    selectedUnderwriter,
    set,
    router,
    recoverExistingEnrolment,
  ]);

  const handleSkipCover = useCallback(() => {
    if (isSubmitting) return;

    if (!planId) {
      setSubmitError(
        "Your savings plan could not be found. Please return to the review step and try again.",
      );
      return;
    }

    // Preserve an existing successful enrolment.
    if (coverEnrolmentId && coverDecision === "ENROLLED") {
      router.push(PAY_ROUTE);
      return;
    }

    set({
      underwriterId: null,
      keyFactsAccepted: false,
      coverEnrolmentId: null,
      coverDecision: "SKIPPED",
    });

    router.push(PAY_ROUTE);
  }, [
    isSubmitting,
    planId,
    coverEnrolmentId,
    coverDecision,
    set,
    router,
  ]);

  const handleBack = useCallback(() => {
    router.push(REVIEW_ROUTE);
  }, [router]);

  return (
    <OnboardingShell
      currentStep="protect"
      completedSteps={[
        "stage",
        "strategy",
        "frequency",
        "target-date",
        "review",
      ]}
      direction="forward"
      showBack
      onBack={handleBack}
    >
      <section className="mx-auto flex w-full max-w-2xl flex-1 flex-col">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#7B19E6]/15 bg-[#F6EEFF] px-3 py-1.5">
            <ShieldCheck
              className="h-3.5 w-3.5 text-[#7B19E6]"
              strokeWidth={2}
            />

            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#7B19E6] sm:text-[11px]">
              Optional add-on
            </span>
          </div>

          <h1 className="max-w-xl text-balance text-[26px] font-bold leading-[1.2] tracking-[-0.8px] text-[#101B4D] sm:text-[30px] md:text-[34px]">
            Optional protection after birth
          </h1>

          <p className="mt-2 max-w-xl text-[13px] leading-6 text-[#64748B] sm:text-[14px]">
            {DISCLAIMERS.cover}
          </p>
        </div>

        {/* Important cover distinction */}
        <div className="mb-6 rounded-2xl border border-[#E8DDF5] bg-[#FCFAFF] p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F1E6FF] text-[#7B19E6]">
              <Info className="h-[18px] w-[18px]" strokeWidth={2} />
            </span>

            <div className="min-w-0">
              <h2 className="text-[13px] font-bold leading-5 text-[#101B4D] sm:text-[14px]">
                Understand what this protection covers
              </h2>

              <p className="mt-1.5 text-[12px] leading-[1.7] text-[#64748B] sm:text-[13px]">
                This is not maternity insurance. Your delivery costs
                are funded through your savings plan. This optional
                cover is for selected post-birth complications, such
                as excessive bleeding or post-operative infection,
                subject to the applicable policy terms.
              </p>
            </div>
          </div>
        </div>

        {/* Eligibility notice */}
        {coverUnavailable && (
          <div
            role="status"
            className="mb-6 rounded-2xl border border-[#F5C6DC] bg-[#FFF0F7] p-4 sm:p-5"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#E92B86]">
                <Info className="h-[18px] w-[18px]" />
              </span>

              <div>
                <h2 className="text-[13px] font-bold text-[#101B4D] sm:text-[14px]">
                  Protection is not available for your timeline
                </h2>

                <p className="mt-1.5 text-[12px] leading-[1.7] text-[#64748B] sm:text-[13px]">
                  This protection needs at least 4 weeks before your
                  expected delivery date. You can still continue with
                  your maternity savings plan as normal.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Underwriter selection */}
        {!coverUnavailable && (
          <>
            <div className="mb-3">
              <h2 className="text-[15px] font-bold text-[#101B4D] sm:text-[16px]">
                Choose your protection provider
              </h2>

              <p className="mt-1 text-[12px] leading-5 text-[#64748B] sm:text-[13px]">
                Select a provider to see the protection option you
                would like to add.
              </p>
            </div>

            <div
              role="group"
              aria-label="Choose a protection provider"
              className="grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              {UNDERWRITERS.map((underwriter) => {
                const isSelected =
                  selectedUnderwriter === underwriter;

                return (
                  <button
                    key={underwriter}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      handleSelectUnderwriter(underwriter)
                    }
                    className={[
                      "group flex min-h-[112px] w-full items-start gap-3 rounded-2xl border p-4 text-left",
                      "touch-manipulation transition-[border-color,background-color,box-shadow] duration-200",
                      "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#7B19E6]/15",
                      isSelected
                        ? "border-[#7B19E6] bg-[#F8F2FF] shadow-[0_3px_14px_rgba(123,25,230,0.08)]"
                        : "border-[#E8EAF0] bg-white hover:border-[#C9A8F0] hover:bg-[#FCFAFF]",
                    ].join(" ")}
                  >
                    <span
                      className={[
                        "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors",
                        isSelected
                          ? "bg-[#7B19E6] text-white"
                          : "bg-[#F6EEFF] text-[#7B19E6] group-hover:bg-[#F0E3FF]",
                      ].join(" ")}
                    >
                      <Building2
                        className="h-5 w-5"
                        strokeWidth={1.8}
                      />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span
                        className={[
                          "block text-[13px] font-bold leading-5 sm:text-[14px]",
                          isSelected
                            ? "text-[#7B19E6]"
                            : "text-[#101B4D]",
                        ].join(" ")}
                      >
                        {underwriter}
                      </span>

                      <span className="mt-1.5 block text-[11px] leading-[1.6] text-[#64748B] sm:text-xs">
                        Benefit limits and waiting period are
                        explained in the Key Facts.
                      </span>
                    </span>

                    <span
                      aria-hidden="true"
                      className={[
                        "flex h-[21px] w-[21px] shrink-0 items-center justify-center rounded-full border transition-all",
                        isSelected
                          ? "border-[#7B19E6] bg-[#7B19E6] text-white"
                          : "border-[#D5D9E2] bg-white text-transparent group-hover:border-[#B58BE8]",
                      ].join(" ")}
                    >
                      <Check
                        className="h-3 w-3"
                        strokeWidth={3}
                      />
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Key Facts consent */}
            <div className="mt-6 rounded-2xl border border-[#E8EAF0] bg-white p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F7] text-[#E92B86]">
                  <FileText
                    className="h-[18px] w-[18px]"
                    strokeWidth={1.8}
                  />
                </span>

                <div className="min-w-0 flex-1">
                  <h2 className="text-[13px] font-bold text-[#101B4D] sm:text-[14px]">
                    Before you opt in
                  </h2>

                  <p className="mt-1 text-[11px] leading-[1.6] text-[#64748B] sm:text-xs">
                    Review the Key Facts, including benefit limits,
                    exclusions and waiting periods, before accepting
                    this protection.
                  </p>
                </div>
              </div>

              <div className="mt-4 border-t border-[#F0EDF4] pt-4">
                <Switch
                  id="protect-key-facts"
                  checked={keyFacts}
                  onCheckedChange={(checked) => {
                    setKeyFacts(checked);
                    setSubmitError(null);
                  }}
                  required
                >
                  <span className="text-[12px] leading-5 text-[#101B4D] sm:text-[13px]">
                    I have read the <strong>Key Facts</strong> and
                    want to opt in.
                  </span>
                </Switch>

                <p className="mt-2 pl-1 text-[10px] leading-[1.6] text-[#94A3B8] sm:text-[11px]">
                  Your acceptance is recorded when you add cover.
                </p>
              </div>
            </div>
          </>
        )}

        {/* Submission error */}
        {submitError && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-[#F5C6DC] bg-[#FFF0F7] px-4 py-3"
          >
            <p className="text-[12px] leading-5 text-[#BA1A1A]">
              {submitError}
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="mt-auto flex flex-col gap-3 pt-7 sm:pt-8">
          {!coverUnavailable && (
            <Button
              type="button"
              onClick={handleAddCover}
              disabled={!canAddCover || isSubmitting}
              isLoading={isSubmitting}
              className={[
                "flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl",
                "bg-[#7B19E6] px-5 text-sm font-semibold text-white",
                "shadow-[0_5px_16px_rgba(123,25,230,0.16)]",
                "transition-all duration-200",
                "hover:bg-[#6914C8]",
                "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#7B19E6]/20",
                "disabled:cursor-not-allowed disabled:bg-[#D9C9EB] disabled:shadow-none",
                "sm:min-h-[54px] sm:text-[15px]",
              ].join(" ")}
            >
              Add cover
              {!isSubmitting && (
                <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
              )}
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            onClick={handleSkipCover}
            disabled={isSubmitting}
            className={[
              "flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl",
              "border-[#E5DDEC] bg-white text-[13px] font-semibold text-[#101B4D]",
              "transition-colors hover:border-[#C9A8F0] hover:bg-[#FCFAFF]",
              "sm:min-h-[52px] sm:text-[14px]",
            ].join(" ")}
          >
            Continue without cover
          </Button>

          <p className="px-3 text-center text-[10px] leading-[1.6] text-[#94A3B8] sm:text-[11px]">
            Protection is optional. Skipping it will not affect
            your maternity savings plan.
          </p>
        </div>
      </section>
    </OnboardingShell>
  );
}