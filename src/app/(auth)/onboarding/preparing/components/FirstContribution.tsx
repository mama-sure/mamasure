"use client";

import { useState, FormEvent } from "react";
import { ArrowLeftIcon } from "@/components/icons";
import { CheckIcon, AlertCircleIcon } from "./PreparingIcons";
import type { PreparingOnboardingData } from "@/features/onboarding/types/preparing";
import { useRouter } from "next/navigation";
import { completeOnboarding, markFirstContribution } from "@/features/auth/services/auth.api";

interface FirstContributionProps {
  data: PreparingOnboardingData;
  onComplete: () => void;
  loading?: boolean;
  journeyType?: "preparing" | "pregnant" | "after-baby";
}

export function FirstContribution({ data, onComplete, loading = false, journeyType = "preparing" }: FirstContributionProps) {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [step, setStep] = useState<"input" | "processing" | "confirming" | "success">("input");
  const [confirmedAmount, setConfirmedAmount] = useState<number | null>(null);

  const isGoalBased = data.strategy === "goal_based";

  const getSuggestedAmount = () => {
    if (isGoalBased) {
      return data.contributionAmount || data.goalAmount || 0;
    }
    return data.contributionAmount || 0;
  };

  const suggestedAmount = getSuggestedAmount();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading || step !== "input") return;

    const cleanPhone = phone.replace(/\D/g, "");
    const contributionAmount = amount ? parseInt(amount.replace(/,/g, ""), 10) : suggestedAmount;

    if (!cleanPhone || cleanPhone.length < 10) {
      setError("Please enter a valid phone number (e.g., 2547XXXXXXXX)");
      return;
    }

    if (!contributionAmount || contributionAmount <= 0) {
      setError("Please enter a valid amount");
      return;
    }

    setStep("processing");
    setError("");

    try {
      // Simulate STK push - in production this would call the backend API
      // const response = await fetch("/api/v1/payments/stk-push", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify({ phone: cleanPhone, amount: contributionAmount })
      // });
      // const { checkoutRequestId } = await response.json();
      
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Wait for backend confirmation - poll for payment status
      setStep("confirming");
      
      // Simulate backend confirmation - in production this would poll /api/v1/payments/status/:checkoutRequestId
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Backend confirmed - fetch exact amount contributed
      const confirmedAmountValue = contributionAmount; // In production: await fetch("/api/v1/payments/confirm/...").then(r => r.json())
      setConfirmedAmount(confirmedAmountValue);
      setStep("success");
      
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed. Please try again.");
      setStep("input");
    }
  };

  const formatAmount = (num: number) => {
    return num.toLocaleString();
  };

  const displayAmount = amount || suggestedAmount.toString();

  if (step === "success") {
    const finalAmount = confirmedAmount ?? suggestedAmount;

    const handleSuccessContinue = async () => {
      try {
        // Mark onboarding as completed
        await completeOnboarding({ journeyType, step: 12 });
        // Mark first contribution as made
        await markFirstContribution();
        // Call parent completion handler
        onComplete();
        // Navigate to dashboard
        router.push("/dashboard");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to complete setup. Please try again.");
      }
    };
    
    return (
      <div className="space-y-6 text-center">
        <div className="mx-auto mb-8">
          <div className="mx-auto w-24 h-24 rounded-full bg-emerald-100 flex items-center justify-center">
            <svg className="w-12 h-12 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>
        </div>

        <h1 className="text-2xl lg:text-3xl font-bold text-[#111827]">
          Congratulations!
        </h1>
        <p className="text-base text-[#4B5563] max-w-md mx-auto">
          Your first contribution of <strong>KES {formatAmount(finalAmount)}</strong> has been received successfully. 
          Your maternity preparation plan is now active!
        </p>

        <div className="rounded-xl bg-emerald-50 p-4 border border-emerald-100">
          <p className="text-sm text-emerald-800">
            <strong>Transaction Details:</strong><br />
            Amount: KES {formatAmount(finalAmount)}<br />
            Phone: {phone.replace(/(\d{3})(\d{3})(\d{4})/, "$1 $2 $3")}<br />
            Status: Completed
          </p>
        </div>

        <button
          onClick={handleSuccessContinue}
          className="w-full h-14 lg:h-16 rounded-full bg-[#9333EA] text-white font-semibold text-base lg:text-lg transition hover:bg-[#7E2DCC] focus:outline-none focus:ring-4 focus:ring-[#9333EA]/25"
        >
          Proceed to Dashboard
        </button>

        <p className="text-sm text-neutral-500 text-center">
          You can track your savings and contributions on the dashboard.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <span className="inline-flex items-center rounded-full bg-[#F3E8FF] px-3 py-1 text-sm font-medium text-[#9333EA]">
        MAKE YOUR FIRST PREPARATION
      </span>

      <div className="space-y-2">
        <h1 className="text-2xl lg:text-3xl font-bold text-[#111827] leading-tight">
          Make your first preparation
        </h1>
        <p className="text-base text-[#4B5563]">
          Complete your setup by making your first contribution. This activates your maternity preparation plan.
        </p>
      </div>

      <div className="rounded-xl bg-white border border-neutral-200 p-5">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              Phone Number (M-Pesa)
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="2547XXXXXXXX"
              className="w-full px-4 py-3 text-base text-black bg-white border-2 border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9333EA]/20 focus:border-[#9333EA]"
              inputMode="tel"
              maxLength={12}
              style={{ color: '#000' }}
            />
            <p className="mt-1 text-xs text-neutral-500">
              Enter in format: 2547XXXXXXXX
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              Contribution Amount
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9333EA] font-medium">KES</span>
              <input
                type="text"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder={suggestedAmount ? `Suggested: KES ${formatAmount(suggestedAmount)}` : "Enter amount"}
                className="w-full pl-10 pr-4 py-3 text-base text-black bg-white border-2 border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9333EA]/20 focus:border-[#9333EA]"
                inputMode="numeric"
                style={{ color: '#000' }}
              />
            </div>
            {suggestedAmount && !amount && (
              <p className="mt-1 text-xs text-[#9333EA]">
                Suggested: KES {formatAmount(suggestedAmount)} per {data.contributionFrequency === "daily" ? "day" : data.contributionFrequency === "weekly" ? "week" : "month"}
              </p>
            )}
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700">
            <AlertCircleIcon className="w-5 h-5 shrink-0" />
            <span className="text-sm">{error}</span>
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={loading || step !== "input"}
        className="w-full h-14 lg:h-16 rounded-full bg-[#9333EA] text-white font-semibold text-base lg:text-lg transition disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#7E2DCC] focus:outline-none focus:ring-4 focus:ring-[#9333EA]/25 flex items-center justify-center gap-2"
      >
        {step === "processing" ? (
          <>
            <span aria-hidden="true" className="size-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            Processing STK Push...
          </>
        ) : step === "confirming" ? (
          <>
            <span aria-hidden="true" className="size-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            Waiting for confirmation...
          </>
        ) : (
          <>
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
            Contribute KES {formatAmount(amount ? parseInt(amount.replace(/,/g, ""), 10) : suggestedAmount)}
          </>
        )}
      </button>

      <p className="text-center text-xs text-neutral-500">
        By contributing, you authorize M-Pesa STK push to your phone. Standard network charges may apply.
      </p>
    </form>
  );
}