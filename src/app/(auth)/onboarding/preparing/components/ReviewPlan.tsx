"use client";

import { FormEvent, useState } from "react";
import { ArrowLeftIcon } from "@/components/icons";
import { CheckIcon } from "./PreparingIcons";
import type { PreparingOnboardingData } from "@/features/onboarding/types/preparing";
import { 
  TIMELINE_OPTIONS, 
  SERVICE_OPTIONS, 
  HEALTH_COVER_OPTIONS,
  SAVING_PURPOSE_OPTIONS,
  HOSPITAL_OPTIONS,
  STRATEGY_OPTIONS,
  GOAL_AMOUNT_OPTIONS,
  FREQUENCY_OPTIONS,
  CONTRIBUTION_AMOUNT_OPTIONS,
  TARGET_DATE_OPTIONS
} from "@/features/onboarding/types/preparing";
import { completePreparing } from "@/features/onboarding/services/preparing.api";
import { saveGoalAmount } from "@/features/onboarding/services/preparing.api";
import { saveContributionFrequency } from "@/features/onboarding/services/preparing.api";
import { saveContributionAmount } from "@/features/onboarding/services/preparing.api";
import { saveTargetDate } from "@/features/onboarding/services/preparing.api";
import { useRouter } from "next/navigation";

interface ReviewPlanProps {
  data: PreparingOnboardingData;
  onComplete: () => void;
  loading?: boolean;
}

function getLabel(options: { value: any; label: string }[], value: any) {
  return options.find(o => o.value === value)?.label || "Not selected";
}

function getHospitalLabel(hospitals: { id: string; name: string }[], id: string | null) {
  return hospitals.find(h => h.id === id)?.name || "Not selected";
}

function formatCurrency(amount: number | null) {
  if (!amount) return "Not set";
  return `KES ${amount.toLocaleString()}`;
}

function getFrequencyLabel(freq: string | null) {
  const labels: Record<string, string> = {
    daily: "Daily",
    weekly: "Weekly",
    monthly: "Monthly",
    custom: "Custom",
  };
  return labels[freq || ""] || "Not selected";
}

function getTargetDateLabel(option: string | null, date: string | null) {
  if (option === "decide_later") return "Decide later";
  if (option === "set_date" && date) return new Date(date).toLocaleDateString("en-KE", { year: "numeric", month: "long", day: "numeric" });
  return "Not set";
}

export function ReviewPlan({ data, onComplete, loading = false }: ReviewPlanProps) {
  const router = useRouter();
  const [error, setError] = useState("");

  const isGoalBased = data.strategy === "goal_based";
  const isContributionBased = data.strategy === "contribution_based";

  const handleComplete = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setError("");
    try {
      // Save all remaining data
      if (isGoalBased && data.goalAmount) {
        await saveGoalAmount({ goal_amount: data.goalAmount });
      }
      if (data.contributionFrequency) {
        await saveContributionFrequency({ contribution_frequency: data.contributionFrequency });
      }
      if (data.contributionAmount) {
        await saveContributionAmount({ contribution_amount: data.contributionAmount });
      }
      if (data.targetDateOption) {
        await saveTargetDate({ 
          target_date: data.targetDate, 
          target_date_option: data.targetDateOption 
        });
      }

      await completePreparing({
        timeline: data.timeline,
        services: data.services,
        healthCover: data.healthCover,
        savingPurpose: data.savingPurpose,
        hospitalId: data.hospitalId,
        strategy: data.strategy,
        goalAmount: data.goalAmount,
        contributionFrequency: data.contributionFrequency,
        contributionAmount: data.contributionAmount,
        targetDate: data.targetDate,
        targetDateOption: data.targetDateOption,
        projectedMonthlyAmount: data.projectedMonthlyAmount,
        projectedTotalAmount: data.projectedTotalAmount,
        estimatedDurationMonths: data.estimatedDurationMonths,
      });

      onComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to complete. Please try again.");
    }
  };

  const reviewSections = [
    {
      title: "Timeline",
      items: [
        { label: "When to start trying", value: getLabel(TIMELINE_OPTIONS, data.timeline) },
      ],
    },
    {
      title: "Services to Prepare For",
      items: data.services.map(s => ({ label: "Service", value: getLabel(SERVICE_OPTIONS, s) })),
    },
    {
      title: "Health Cover",
      items: [
        { label: "Status", value: getLabel(HEALTH_COVER_OPTIONS, data.healthCover) },
      ],
    },
    data.savingPurpose ? {
      title: "Saving Purpose",
      items: [
        { label: "Purpose", value: getLabel(SAVING_PURPOSE_OPTIONS, data.savingPurpose) },
      ],
    } : null,
    {
      title: "Preferred Hospital",
      items: [
        { label: "Hospital", value: getHospitalLabel(HOSPITAL_OPTIONS, data.hospitalId) },
      ],
    },
    {
      title: "Strategy",
      items: [
        { label: "Approach", value: getLabel(STRATEGY_OPTIONS, data.strategy) },
      ],
    },
    isGoalBased && data.goalAmount ? {
      title: "Maternity Goal",
      items: [
        { label: "Goal Amount", value: formatCurrency(data.goalAmount) },
        { label: "Frequency", value: getFrequencyLabel(data.contributionFrequency) },
      ],
    } : null,
    isContributionBased && data.contributionAmount ? {
      title: "Contribution Plan",
      items: [
        { label: "Frequency", value: getFrequencyLabel(data.contributionFrequency) },
        { label: `Amount per ${getFrequencyLabel(data.contributionFrequency).toLowerCase()}`, value: formatCurrency(data.contributionAmount) },
        { label: "Estimated Monthly", value: formatCurrency(data.projectedMonthlyAmount) },
        { label: "Projected Total", value: formatCurrency(data.projectedTotalAmount) },
        data.estimatedDurationMonths && { label: "Estimated Duration", value: `${data.estimatedDurationMonths} months` },
      ].filter(Boolean) as { label: string; value: string }[],
    } : null,
    {
      title: "Target Date",
      items: [
        { label: "Target Date", value: getTargetDateLabel(data.targetDateOption, data.targetDate) },
      ],
    },
  ].filter(Boolean) as { title: string; items: { label: string; value: string }[] }[];

  return (
    <form onSubmit={handleComplete} noValidate className="space-y-6">
      <span className="inline-flex items-center rounded-full bg-[#F3E8FF] px-3 py-1 text-sm font-medium text-[#9333EA]">
        REVIEW YOUR PLAN
      </span>

      <div className="space-y-2">
        <h1 className="text-2xl lg:text-3xl font-bold text-[#111827] leading-tight">
          Review your plan
        </h1>
        <p className="text-base text-[#4B5563]">
          Here is a summary of your maternity preparation. Please review and confirm.
        </p>
      </div>

      <div className="space-y-6">
        {reviewSections.map((section, index) => (
          <div key={index} className="rounded-xl bg-white border border-neutral-200 p-5">
            <h3 className="text-sm font-semibold text-[#9333EA] uppercase tracking-wider mb-4">
              {section.title}
            </h3>
            <dl className="space-y-3">
              {section.items.map((item, i) => (
                <div key={i} className="flex items-center justify-between gap-4 py-2 border-b border-neutral-100 last:border-0">
                  <dt className="text-sm text-neutral-600">{item.label}</dt>
                  <dd className="text-sm font-medium text-[#111827] text-right">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600 text-center">
          {error}
        </p>
      )}

      <div className="flex items-center gap-3 rounded-xl bg-emerald-50 p-4 border border-emerald-100">
        <svg className="w-5 h-5 text-emerald-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
        <p className="text-sm text-emerald-800">
          <strong>Almost there!</strong> After reviewing, you&apos;ll make your first contribution to activate your plan.
        </p>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full h-14 lg:h-16 rounded-full bg-[#9333EA] text-white font-semibold text-base lg:text-lg transition disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#7E2DCC] focus:outline-none focus:ring-4 focus:ring-[#9333EA]/25 flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <span aria-hidden="true" className="size-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            Completing...
          </>
        ) : (
          "Confirm & Make First Contribution"
        )}
      </button>
    </form>
  );
}