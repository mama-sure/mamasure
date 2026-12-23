
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { contributionsApi } from "@/lib/api/client";
import type { ContributionResponse } from "@/lib/api";
import { useOnboardingDraft } from "@/store/onboarding";
import { Button } from "@/components/ui";
import { kes } from "@/domain";

type VerificationState =
  | "checking"
  | "success"
  | "pending"
  | "failed"
  | "unavailable"
  | "missing";

function formatKes(value: string | number | null | undefined): string {
  const amount = Number(value);

  return Number.isFinite(amount) ? kes(amount) : "—";
}

export default function DonePage() {
  const router = useRouter();

  const {
    amount,
    msisdn,
    contributionId,
    set,
  } = useOnboardingDraft();

  const [verification, setVerification] = useState<VerificationState>(
    contributionId ? "checking" : "missing",
  );
  const [paymentDetails, setPaymentDetails] =
    useState<ContributionResponse | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const verifyContribution = useCallback(async () => {
    if (!contributionId) {
      setVerification("missing");
      return;
    }

    setVerification("checking");

    try {
      const response = await contributionsApi.get(contributionId);

      setPaymentDetails(response);
      set({ paymentStatus: response.status });

      if (response.status === "success") {
        setVerification("success");
        return;
      }

      if (response.status === "failed") {
        setVerification("failed");
        return;
      }

      setVerification("pending");
    } catch {
      setVerification("unavailable");
    }
  }, [contributionId, set]);

  useEffect(() => {
  const timer = window.setTimeout(() => {
    void verifyContribution();
  }, 0);

  return () => window.clearTimeout(timer);
}, [verifyContribution, refreshKey]);

  const handleRefresh = () => {
    setRefreshKey((current) => current + 1);
  };

  const handleRetryPayment = () => {
    router.push("/onboarding/pay");
  };

  const isVerified = verification === "success";
  const isChecking = verification === "checking";

  const grossAmount = paymentDetails?.amount ?? amount;
  const netAmount = paymentDetails?.net_amount;
  const fees = paymentDetails?.fees;

  return (
    <section className="min-h-[100dvh] bg-white px-[22px] pb-8 pt-[max(18px,env(safe-area-inset-top))] text-[#334155] sm:px-10 lg:px-0 lg:pb-0 lg:pt-0">
      <div className="mx-auto flex min-h-[80vh] w-full max-w-md flex-col items-center justify-center text-center">
        {isVerified ? (
          <>
            <div
              className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-full border-4 border-[#16A36A]/20"
              aria-hidden="true"
            >
              <svg
                className="absolute inset-0 h-full w-full animate-[dash_1.5s_ease-out_forwards]"
                viewBox="0 0 52 52"
              >
                <circle
                  cx="26"
                  cy="26"
                  r="20"
                  stroke="#E5E7EB"
                  strokeWidth="4"
                  fill="none"
                  strokeDasharray="125.6"
                  strokeDashoffset="125.6"
                />
                <circle
                  cx="26"
                  cy="26"
                  r="20"
                  stroke="#16A36A"
                  strokeWidth="4"
                  fill="none"
                  strokeDasharray="125.6"
                  strokeDashoffset="0"
                />
              </svg>

              <span className="absolute text-[24px] text-[#16A36A]">
                ✓
              </span>
            </div>

            <h1 className="text-[25px] font-bold leading-[1.2] tracking-[-0.6px] text-[#101B4D] sm:text-[28px]">
              Contribution received
            </h1>

            <p className="mt-2 text-[14px] leading-6 text-[#64748B]">
              Your payment has been confirmed. You are one step closer to
              your maternity goal.
            </p>

            <div className="mt-8 w-full rounded-[22px] border border-[#E9E3F1] bg-white p-6 text-left shadow-[0_12px_36px_-30px_rgba(27,18,51,.35)]">
              <h2 className="mb-5 text-[15px] font-semibold text-[#101B4D]">
                Payment summary
              </h2>

              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4 text-[13px]">
                  <span className="text-[#64748B]">Amount paid</span>
                  <span className="font-semibold text-[#101B4D]">
                    {formatKes(grossAmount)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 text-[13px]">
                  <span className="text-[#64748B]">Maternity savings</span>
                  <span className="font-semibold text-[#101B4D]">
                    {formatKes(netAmount)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 text-[13px]">
                  <span className="text-[#64748B]">Total fees</span>
                  <span className="font-semibold text-[#101B4D]">
                    {formatKes(fees?.total)}
                  </span>
                </div>

                {fees && (
                  <>
                    <div className="flex items-center justify-between gap-4 text-[12px]">
                      <span className="text-[#8790A3]">Joining fee</span>
                      <span className="text-[#64748B]">
                        {formatKes(fees.joining_fee)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-4 text-[12px]">
                      <span className="text-[#8790A3]">Platform fee</span>
                      <span className="text-[#64748B]">
                        {formatKes(fees.platform_fee)}
                      </span>
                    </div>
                  </>
                )}

                {paymentDetails?.checkout_request_id && (
                  <div className="flex items-start justify-between gap-4 border-t border-[#F0ECF5] pt-4 text-[12px]">
                    <span className="text-[#64748B]">
                      Payment request ID
                    </span>
                    <span className="max-w-[60%] break-all text-right font-mono text-[#64748B]">
                      {paymentDetails.checkout_request_id}
                    </span>
                  </div>
                )}

                {msisdn && (
                  <div className="flex items-center justify-between gap-4 text-[12px]">
                    <span className="text-[#64748B]">Phone number</span>
                    <span className="font-medium text-[#101B4D]">
                      {msisdn}
                    </span>
                  </div>
                )}
              </div>

              {!paymentDetails?.fees && (
                <p className="mt-4 text-[11px] leading-5 text-[#8790A3]">
                  The payment was confirmed. The payment breakdown is not
                  currently available.
                </p>
              )}
            </div>

            <div className="mt-8 flex w-full flex-col gap-3">
              <Button
                type="button"
                onClick={() => router.push("/app/plan")}
                className="w-full"
              >
                View plan
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/app")}
                className="w-full"
              >
                Go to my dashboard
              </Button>
            </div>
          </>
        ) : (
          <>
            <div
              className={`mb-6 flex h-20 w-20 items-center justify-center rounded-full border-4 ${
                verification === "failed"
                  ? "border-red-100 bg-red-50 text-red-600"
                  : "border-[#7B19E6]/15 bg-[#F6EEFF] text-[#7B19E6]"
              }`}
              aria-hidden="true"
            >
              {isChecking ? (
                <span className="h-8 w-8 animate-spin rounded-full border-4 border-[#7B19E6]/20 border-t-[#7B19E6]" />
              ) : verification === "failed" ? (
                <span className="text-3xl">!</span>
              ) : (
                <span className="text-3xl">⏳</span>
              )}
            </div>

            <h1 className="text-[25px] font-bold leading-[1.2] tracking-[-0.6px] text-[#101B4D] sm:text-[28px]">
              {isChecking && "Verifying your payment"}
              {verification === "pending" && "Payment processing"}
              {verification === "failed" && "Payment not completed"}
              {verification === "unavailable" && "Unable to verify payment"}
              {verification === "missing" && "No payment to verify"}
            </h1>

            <p className="mt-2 text-[14px] leading-6 text-[#64748B]">
              {isChecking &&
                "Please wait while we confirm your contribution with the payment service."}

              {verification === "pending" &&
                "Your payment is still being processed. We have not yet received final confirmation. Please check again shortly."}

              {verification === "failed" &&
                "The payment service has reported that this contribution was unsuccessful. You can return to the payment page to try again."}

              {verification === "unavailable" &&
                "We could not reach the payment service to confirm your contribution. This does not mean your payment failed. Please check again before attempting another payment."}

              {verification === "missing" &&
                "There is no saved contribution reference to verify. Return to the payment page to continue."}
            </p>

            {grossAmount != null && (
              <div className="mt-6 w-full rounded-[18px] border border-[#E9E3F1] p-5 text-left">
                <div className="flex items-center justify-between gap-4 text-[13px]">
                  <span className="text-[#64748B]">Contribution amount</span>
                  <span className="font-semibold text-[#101B4D]">
                    {formatKes(grossAmount)}
                  </span>
                </div>

                {contributionId && (
                  <p className="mt-3 break-all text-[11px] text-[#8790A3]">
                    Contribution ID: {contributionId}
                  </p>
                )}
              </div>
            )}

            <div className="mt-8 flex w-full flex-col gap-3">
              {(verification === "pending" ||
                verification === "unavailable") && (
                <Button
                  type="button"
                  onClick={handleRefresh}
                  disabled={isChecking}
                  className="w-full"
                >
                  {isChecking ? "Checking..." : "Check payment status"}
                </Button>
              )}

              {verification === "failed" && (
                <Button
                  type="button"
                  onClick={handleRetryPayment}
                  className="w-full"
                >
                  Try payment again
                </Button>
              )}

              {verification === "missing" && (
                <Button
                  type="button"
                  onClick={handleRetryPayment}
                  className="w-full"
                >
                  Return to payment
                </Button>
              )}

              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/app")}
                className="w-full"
              >
                Go to dashboard
              </Button>
            </div>
          </>
        )}

        <div className="mt-8 flex items-center gap-2 text-[11px] text-[#8790A3]">
          <span className="text-[#7B19E6]" aria-hidden="true">
            📲
          </span>
          <span>Install Mama Sure for the best experience</span>
        </div>
      </div>
    </section>
  );
}