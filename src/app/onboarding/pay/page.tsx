
"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Info,
  ShieldCheck,
  Smartphone,
  Wallet,
  Clock3,
} from "lucide-react";

import { useOnboardingDraft } from "@/store/onboarding";
import { OnboardingShell } from "@/components/feature/onboarding/OnboardingShell";
import { Button, Field } from "@/components/ui";

import { contributionsApi } from "@/lib/api/client";
import type {
  ContributionResponse,
  ContributionStatus,
} from "@/lib/api";
import { copyForError } from "@/lib/api/errors";
import { trustCopy } from "@/content/trust";
import { kes } from "@/domain";

const MINIMUM_FIRST_CONTRIBUTION = 200;
const STATUS_POLL_ATTEMPTS = 8;
const STATUS_POLL_INTERVAL_MS = 2500;

type PaymentKeyRecord = {
  key: string;
  fingerprint: string;
};

function flagsTrustClaimEnabled(): boolean {
  return (
    typeof process !== "undefined" &&
    process.env.NEXT_PUBLIC_TRUST_BANK_CLAIM_ENABLED !== "false"
  );
}

function getPaymentKey(
  storedValue: string | null,
  fingerprint: string,
): string {
  if (storedValue) {
    try {
      const parsed = JSON.parse(storedValue) as PaymentKeyRecord;

      if (
        parsed.fingerprint === fingerprint &&
        typeof parsed.key === "string" &&
        parsed.key.length > 0
      ) {
        return parsed.key;
      }
    } catch {
      // An older plain UUID cannot be safely matched to a request.
    }
  }

  return crypto.randomUUID();
}

function savePaymentKey(
  key: string,
  fingerprint: string,
): string {
  return JSON.stringify({ key, fingerprint } satisfies PaymentKeyRecord);
}

function sleep(milliseconds: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, milliseconds);
  });
}

function isContributionStatus(
  value: unknown,
): value is ContributionStatus {
  return (
    value === "pending" ||
    value === "success" ||
    value === "failed"
  );
}

export default function PayPage() {
  const router = useRouter();

  const {
    contribution,
    frequency,
    msisdn,
    planId,
    contributionId,
    paymentStatus,
    paymentIdempotencyKey,
    set,
  } = useOnboardingDraft();

  const [useDefaultMsisdn, setUseDefaultMsisdn] = useState(true);
  const [customMsisdn, setCustomMsisdn] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [paymentDetails, setPaymentDetails] =
    useState<ContributionResponse | null>(null);

  // A persisted contribution ID always means we must recover its status.
  // Never start another payment merely because the saved status is missing.
  const [localStatus, setLocalStatus] =
    useState<ContributionStatus | null>(() => {
      if (!contributionId) return null;

      return paymentStatus === "success" ? "success" : "pending";
    });

  const trust = trustCopy(flagsTrustClaimEnabled());

  const finalAmount =
    typeof contribution === "number" &&
    Number.isFinite(contribution)
      ? contribution
      : 0;

  const hasContribution = finalAmount > 0;

  const isValidContribution =
    Number.isInteger(finalAmount) &&
    finalAmount >= MINIMUM_FIRST_CONTRIBUTION;

  const normalizedDefaultPhone = msisdn?.trim() ?? "";
  const normalizedCustomPhone = customMsisdn.replace(/\D/g, "");

  const selectedPhone = useMemo(() => {
    if (useDefaultMsisdn) {
      return normalizedDefaultPhone;
    }

    if (normalizedCustomPhone.length !== 9) {
      return "";
    }

    return `+254${normalizedCustomPhone}`;
  }, [
    useDefaultMsisdn,
    normalizedDefaultPhone,
    normalizedCustomPhone,
  ]);

  const isValidPhone = selectedPhone.length > 0;

  const hasPendingContribution =
    Boolean(contributionId) && localStatus === "pending";

  const isSuccess = localStatus === "success";

  const handleTogglePhone = useCallback(() => {
    setUseDefaultMsisdn((current) => !current);
    setError("");
  }, []);

  const applyContributionResponse = useCallback(
    (response: ContributionResponse) => {
      set({
        contributionId: response.contribution_id,
        paymentStatus: response.status,
      });

      setLocalStatus(response.status);
      setPaymentDetails(response);
    },
    [set],
  );

  // A confirmed failure is a completed attempt, not a pending payment.
  // Clear its ID and key so the customer can safely make a fresh attempt.
  const resetFailedContribution = useCallback(() => {
    set({
      contributionId: null,
      paymentStatus: null,
      paymentIdempotencyKey: null,
    });

    setLocalStatus(null);
  }, [set]);

  const checkContributionStatus = useCallback(
    async (id: string): Promise<ContributionResponse> => {
      const response = await contributionsApi.get(id);

      if (!isContributionStatus(response.status)) {
        throw new Error(
          "The payment status returned by the server is invalid.",
        );
      }

      applyContributionResponse(response);

      return response;
    },
    [applyContributionResponse],
  );

  const pollContributionStatus = useCallback(
    async (id: string): Promise<ContributionStatus> => {
      for (
        let attempt = 0;
        attempt < STATUS_POLL_ATTEMPTS;
        attempt += 1
      ) {
        const response = await checkContributionStatus(id);

        if (response.status !== "pending") {
          return response.status;
        }

        if (attempt < STATUS_POLL_ATTEMPTS - 1) {
          await sleep(STATUS_POLL_INTERVAL_MS);
        }
      }

      return "pending";
    },
    [checkContributionStatus],
  );

  const handleContribute = useCallback(async () => {
    if (loading) return;

    setError("");

    if (!planId) {
      setError(
        "Your savings plan could not be found. Please return to the plan review step.",
      );
      return;
    }

    if (!isValidContribution) {
      setError(
        `Your first contribution must be at least ${kes(MINIMUM_FIRST_CONTRIBUTION)}. Please return to your savings plan and select a valid amount.`,
      );
      return;
    }

    if (!selectedPhone) {
      setError(
        useDefaultMsisdn
          ? "Your saved phone number is unavailable. Please use a different number."
          : "Enter a valid Kenyan phone number with 9 digits after +254.",
      );
      return;
    }

    setLoading(true);

    try {
      // Recovery takes priority over initiation whenever a contribution ID
      // exists. This prevents duplicate STK Push requests after refreshes
      // or interrupted status checks.
      if (contributionId) {
        const status = await pollContributionStatus(contributionId);

        if (status === "success") {
          router.push("/onboarding/done");
          return;
        }

        if (status === "failed") {
          resetFailedContribution();

          setError(
            "Your payment was not completed. You can try again with a new payment request.",
          );
          return;
        }

        setError(
          "Your payment is still being confirmed. Please approve the M-PESA prompt if it is still available, then check again.",
        );
        return;
      }

      const fingerprint = JSON.stringify({
        planId,
        amount: finalAmount,
        msisdn: selectedPhone,
      });

      const idempotencyKey = getPaymentKey(
        paymentIdempotencyKey,
        fingerprint,
      );

      // Persist the key before making the request. If the network fails
      // after the backend receives it, a retry reuses the same key.
      set({
        paymentIdempotencyKey: savePaymentKey(
          idempotencyKey,
          fingerprint,
        ),
        amount: finalAmount,
        contribution: finalAmount,
        msisdn: selectedPhone,
      });

      const initiated = await contributionsApi.initiate({
        plan_id: planId,
        amount: finalAmount,
        msisdn: selectedPhone,
        idempotency_key: idempotencyKey,
      });

      if (!isContributionStatus(initiated.status)) {
        throw new Error(
          "The payment status returned by the server is invalid.",
        );
      }

      applyContributionResponse(initiated);

      if (initiated.status === "success") {
        router.push("/onboarding/done");
        return;
      }

      if (initiated.status === "failed") {
        resetFailedContribution();

        setError(
          "Your payment could not be completed. Please check your details and try again.",
        );
        return;
      }

      // A pending response means the backend accepted the request.
      // It does not mean the customer has completed the M-PESA payment.
      const status = await pollContributionStatus(
        initiated.contribution_id,
      );

      if (status === "success") {
        router.push("/onboarding/done");
        return;
      }

      if (status === "failed") {
        resetFailedContribution();

        setError(
          "Your payment was not completed. You can try again.",
        );
        return;
      }

      setError(
        "Your payment is still pending confirmation. Approve the M-PESA prompt if it is available, then check your payment status again.",
      );
    } catch (err: unknown) {
      // Keep the idempotency key and any saved contribution ID.
      // The next attempt can recover the original backend request.
      setError(copyForError(err).message);
    } finally {
      setLoading(false);
    }
  }, [
    loading,
    planId,
    isValidContribution,
    selectedPhone,
    useDefaultMsisdn,
    contributionId,
    pollContributionStatus,
    paymentIdempotencyKey,
    finalAmount,
    set,
    applyContributionResponse,
    resetFailedContribution,
    router,
  ]);

  const handleBack = useCallback(() => {
    router.push("/onboarding/protect");
  }, [router]);

  const handleChangeContribution = useCallback(() => {
    router.push("/onboarding/frequency");
  }, [router]);

  return (
    <OnboardingShell
      currentStep="pay"
      completedSteps={[
        "stage",
        "strategy",
        "frequency",
        "target-date",
        "review",
        "protect",
      ]}
      direction="forward"
      showBack
      onBack={handleBack}
    >
      <section className="mx-auto flex w-full max-w-2xl flex-1 flex-col">
        <div className="mb-6 sm:mb-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#7B19E6]/15 bg-[#F6EEFF] px-3 py-1.5">
            <Wallet
              className="h-3.5 w-3.5 text-[#7B19E6]"
              strokeWidth={2}
            />
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#7B19E6] sm:text-[11px]">
              Secure payment
            </span>
          </div>

          <h1 className="max-w-xl text-balance text-[26px] font-bold leading-[1.2] tracking-[-0.8px] text-[#101B4D] sm:text-[30px] md:text-[34px]">
            Complete your first contribution
          </h1>

          <p className="mt-2 max-w-xl text-[13px] leading-6 text-[#64748B] sm:text-[14px]">
            Your savings plan is ready. Review your payment details
            and confirm your first contribution using M-PESA.
          </p>
        </div>

        {!planId ? (
          <div className="rounded-2xl border border-[#F5C6DC] bg-[#FFF0F7] p-5 sm:p-6">
            <h2 className="text-[15px] font-bold text-[#101B4D]">
              Your savings plan is unavailable
            </h2>
            <p className="mt-2 text-[12px] leading-6 text-[#64748B]">
              We could not find the plan associated with this payment.
              Return to the review step to verify your savings plan.
            </p>
            <Button
              type="button"
              onClick={() => router.push("/onboarding/review")}
              className="mt-5 w-full"
            >
              Return to plan review
            </Button>
          </div>
        ) : !hasContribution ? (
          <div className="rounded-2xl border border-[#E8DDF5] bg-[#FCFAFF] p-5 sm:p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F6EEFF] text-[#7B19E6]">
              <Info className="h-5 w-5" />
            </div>

            <h2 className="mt-4 text-[15px] font-bold text-[#101B4D]">
              Your contribution amount is missing
            </h2>

            <p className="mt-2 text-[12px] leading-6 text-[#64748B]">
              Return to your savings plan to choose your contribution
              amount and frequency before proceeding to payment.
            </p>

            <Button
              type="button"
              onClick={handleChangeContribution}
              className="mt-5 w-full"
            >
              Return to savings plan
            </Button>
          </div>
        ) : (
          <>
            <div className="space-y-5 sm:space-y-6">
              <div className="overflow-hidden rounded-2xl border border-[#E8DDF5] bg-white">
                <div className="border-b border-[#F0EDF4] bg-[#FCFAFF] px-4 py-3.5 sm:px-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-[#7B19E6]" />
                      <h2 className="text-[13px] font-bold text-[#101B4D] sm:text-[14px]">
                        Payment summary
                      </h2>
                    </div>

                    <span className="rounded-full bg-[#EAF8EF] px-2.5 py-1 text-[10px] font-semibold text-[#168044]">
                      First contribution
                    </span>
                  </div>
                </div>

                <div className="p-4 sm:p-5">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-[#94A3B8]">
                    Amount you are paying
                  </p>

                  <p className="mt-2 text-[32px] font-bold tracking-[-1.2px] text-[#101B4D] sm:text-[38px]">
                    {kes(finalAmount)}
                  </p>

                  <p className="mt-1 text-[11px] text-[#94A3B8]">
                    Your selected contribution
                    {frequency ? ` · ${frequency.toLowerCase()}` : ""}
                  </p>

                  <button
                    type="button"
                    onClick={handleChangeContribution}
                    disabled={hasPendingContribution}
                    className="mt-3 text-[11px] font-semibold text-[#7B19E6] hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Change savings plan
                  </button>

                  <div className="my-5 border-t border-dashed border-[#E8EAF0]" />

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[12px] text-[#64748B] sm:text-[13px]">
                      M-PESA payment amount
                    </span>
                    <span className="text-[13px] font-semibold text-[#101B4D]">
                      {kes(finalAmount)}
                    </span>
                  </div>

                  {paymentDetails && (
                    <div className="mt-4 space-y-3 border-t border-[#F0EDF4] pt-4">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[12px] text-[#64748B]">
                          Joining fee
                        </span>
                        <span className="text-[13px] font-semibold text-[#101B4D]">
                          {kes(Number(paymentDetails.fees.joining_fee))}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[12px] text-[#64748B]">
                          Platform fee
                        </span>
                        <span className="text-[13px] font-semibold text-[#101B4D]">
                          {kes(Number(paymentDetails.fees.platform_fee))}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[12px] font-semibold text-[#101B4D]">
                          Total fees
                        </span>
                        <span className="text-[13px] font-bold text-[#101B4D]">
                          {kes(Number(paymentDetails.fees.total))}
                        </span>
                      </div>

                      <div className="mt-4 rounded-xl bg-[#F6EEFF] p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="text-[12px] font-bold text-[#101B4D]">
                              Added to your savings
                            </p>
                            <p className="mt-1 text-[10px] text-[#64748B]">
                              Confirmed by the payment service
                            </p>
                          </div>
                          <p className="text-[23px] font-bold tracking-tight text-[#7B19E6]">
                            {kes(Number(paymentDetails.net_amount))}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {!paymentDetails && (
                    <p className="mt-4 text-[11px] leading-5 text-[#94A3B8]">
                      Any applicable fees and the net savings amount
                      will be confirmed by the payment service.
                    </p>
                  )}
                </div>

                <div className="flex items-start gap-2.5 border-t border-[#E8DDF5] bg-[#FCFAFF] px-4 py-3.5 sm:px-5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#7B19E6]" />
                  <p className="text-[11px] leading-[1.7] text-[#64748B] sm:text-xs">
                    M-PESA will request{" "}
                    <strong className="font-semibold text-[#101B4D]">
                      {kes(finalAmount)}
                    </strong>
                    . The backend confirms applicable fees and the
                    amount credited to your savings.
                  </p>
                </div>
              </div>

              <div>
                <div className="mb-3">
                  <h2 className="text-[14px] font-bold text-[#101B4D] sm:text-[15px]">
                    Payment method
                  </h2>
                  <p className="mt-1 text-[11px] leading-5 text-[#64748B] sm:text-xs">
                    Choose the phone number that should receive your
                    M-PESA payment prompt.
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E8EAF0] bg-white p-4 sm:p-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F6EEFF] text-[#7B19E6]">
                      <Smartphone className="h-5 w-5" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-medium uppercase tracking-wider text-[#94A3B8]">
                        {useDefaultMsisdn
                          ? "Saved phone number"
                          : "Payment phone number"}
                      </p>
                      <p className="mt-1 break-all text-[13px] font-bold text-[#101B4D] sm:text-[14px]">
                        {useDefaultMsisdn
                          ? normalizedDefaultPhone || "No saved phone number"
                          : "Using a different number"}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleTogglePhone}
                      disabled={hasPendingContribution || isSuccess}
                      className="shrink-0 rounded-lg px-2.5 py-2 text-[11px] font-bold text-[#7B19E6] transition-colors hover:bg-[#F6EEFF] disabled:opacity-50 sm:text-xs"
                    >
                      {useDefaultMsisdn ? "Change" : "Use saved"}
                    </button>
                  </div>

                  {!useDefaultMsisdn && (
                    <div className="mt-4 border-t border-[#F0EDF4] pt-4">
                      <Field
                        id="pay-msisdn"
                        label="M-PESA phone number"
                        type="tel"
                        inputMode="numeric"
                        value={customMsisdn}
                        onChange={(event) => {
                          setCustomMsisdn(
                            event.target.value.replace(/\D/g, "").slice(0, 9),
                          );
                          setError("");
                        }}
                        placeholder="712 345 678"
                      />
                      <p className="mt-2 text-[10px] leading-5 text-[#94A3B8] sm:text-[11px]">
                        Enter 9 digits after +254. Ensure the phone
                        is active and available to approve the payment.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-[#E8EAF0] bg-white p-4 sm:p-5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F6EEFF] text-[#7B19E6]">
                  <ShieldCheck className="h-[18px] w-[18px]" />
                </span>
                <div className="min-w-0">
                  <p className="text-[12px] font-semibold leading-5 text-[#101B4D]">
                    Your money and contributions
                  </p>
                  <p className="mt-1 text-[11px] leading-[1.7] text-[#64748B] sm:text-xs">
                    {trust.title}
                  </p>
                </div>
              </div>

              {hasPendingContribution && (
                <div className="rounded-xl border border-[#E8DDF5] bg-[#FCFAFF] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Clock3 className="h-4 w-4 text-[#7B19E6]" />
                    <p className="text-[12px] font-semibold text-[#101B4D]">
                      Payment awaiting confirmation
                    </p>
                  </div>
                  <p className="mt-2 text-[11px] leading-5 text-[#64748B]">
                    Your payment request has been created. Do not start
                    another payment. Check the status of this request.
                  </p>
                </div>
              )}

              {isSuccess && (
                <div className="rounded-xl border border-[#BDE8D0] bg-[#EAF8EF] px-4 py-3">
                  <p className="text-[12px] font-semibold text-[#168044]">
                    Payment confirmed.
                  </p>
                  <p className="mt-1 text-[11px] leading-5 text-[#356B4C]">
                    Your contribution has been confirmed by the backend.
                  </p>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  aria-live="polite"
                  className="rounded-xl border border-[#F5C6DC] bg-[#FFF0F7] px-4 py-3"
                >
                  <p className="text-[12px] leading-5 text-[#A61B55] sm:text-[13px]">
                    {error}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-auto pt-7 sm:pt-8">
              {isSuccess ? (
                <Button
                  type="button"
                  onClick={() => router.push("/onboarding/done")}
                  className="flex min-h-[53px] w-full items-center justify-center gap-2 rounded-xl bg-[#16A36A] px-5 text-sm font-semibold text-white sm:min-h-[56px]"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  type="button"
                  isLoading={loading}
                  disabled={
                    loading ||
                    !isValidContribution ||
                    !isValidPhone
                  }
                  onClick={handleContribute}
                  className={[
                    "flex min-h-[53px] w-full items-center justify-center gap-2 rounded-xl",
                    "bg-[#7B19E6] px-5 text-sm font-semibold text-white",
                    "shadow-[0_5px_16px_rgba(123,25,230,0.18)]",
                    "transition-all duration-200",
                    "hover:bg-[#6914C8]",
                    "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#7B19E6]/20",
                    "disabled:cursor-not-allowed disabled:bg-[#D9C9EB] disabled:shadow-none",
                    "sm:min-h-[56px] sm:text-[15px]",
                  ].join(" ")}
                >
                  {loading
                    ? "Checking payment..."
                    : hasPendingContribution
                      ? "Check payment status"
                      : `Pay ${kes(finalAmount)}`}
                  {!loading && (
                    <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
                  )}
                </Button>
              )}

              <div className="mt-3 flex items-center justify-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#16A36A]" />
                <p className="text-center text-[10px] leading-[1.6] text-[#94A3B8] sm:text-[11px]">
                  Confirm your payment securely through an M-PESA prompt.
                </p>
              </div>
            </div>
          </>
        )}
      </section>
    </OnboardingShell>
  );
}