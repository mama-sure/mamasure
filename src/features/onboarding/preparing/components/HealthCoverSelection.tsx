"use client";

import { useState, FormEvent } from "react";
import {
  ShieldCheckIcon,
  ShieldAlertIcon,
  ShieldQuestionIcon,
  InfoIcon,
} from "@/app/(auth)/onboarding/preparing/components/PreparingIcons";
import { getHealthCoverIcon } from "@/app/(auth)/onboarding/preparing/components/PreparingIcons";
import type { HealthCoverOption, HealthCoverOptionConfig } from "@/features/onboarding/types/preparing";
import { HEALTH_COVER_OPTIONS } from "@/features/onboarding/types/preparing";
import { saveHealthCover } from "@/features/onboarding/services/preparing.api";
import type { PreparingOnboardingData } from "@/features/onboarding/types/preparing";

interface HealthCoverSelectionProps {
  selectedValue: HealthCoverOption | null;
  onSelect: (value: HealthCoverOption) => void;
  onContinue: () => void;
  timeline: PreparingOnboardingData["timeline"];
  services: PreparingOnboardingData["services"];
  loading?: boolean;
}

export function HealthCoverSelection({
  selectedValue,
  onSelect,
  onContinue,
  timeline,
  services,
  loading = false,
}: HealthCoverSelectionProps) {
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedValue || loading) return;

    setError("");
    try {
      await saveHealthCover({ healthCover: selectedValue });
      onContinue();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save. Please try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl lg:text-3xl font-bold text-[#111827] leading-tight">
          Do you currently have health cover?
        </h1>
        <p className="text-base text-[#4B5563]">
          This helps us recommend the right options for you.
        </p>
      </div>

      <div className="space-y-3" role="radiogroup" aria-label="Health cover options">
        {HEALTH_COVER_OPTIONS.map((option) => {
          const Icon = getHealthCoverIcon(option.icon);

          return (
            <label
              key={option.value}
              className={`relative flex cursor-pointer items-center gap-4 rounded-xl border-2 p-4 transition-all duration-200 ${
                selectedValue === option.value
                  ? "bg-[#F3E8FF] border-[#9333EA] shadow-[0_0_0_1px_#9333EA]"
                  : "bg-white border-neutral-200 hover:border-[#9333EA]/50 hover:bg-[#FAF5FF]"
              }`}
            >
              <input
                type="radio"
                name="healthCover"
                value={option.value}
                checked={selectedValue === option.value}
                onChange={() => onSelect(option.value)}
                className="peer sr-only"
                aria-label={option.label}
              />

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F3E8FF] text-[#9333EA]">
                <Icon />
              </div>

              <div className="flex-1">
                <span className="text-base font-medium text-[#111827]">{option.label}</span>
                <p className="text-sm text-[#4B5563]">{option.description}</p>
              </div>

              <div className="flex h-6 w-6 shrink-0 items-center justify-center">
                {selectedValue === option.value ? (
                  <svg className="w-5 h-5 text-[#9333EA]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <circle cx="12" cy="12" r="4" fill="currentColor" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5 text-neutral-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                  </svg>
                )}
              </div>
            </label>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600 text-center">
          {error}
        </p>
      )}

      <div className="flex gap-3 rounded-xl bg-emerald-50 p-4 border border-emerald-100">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EC4899] text-white">
          <InfoIcon className="size-5" strokeWidth={2.5} />
        </div>
        <div className="flex-1 text-sm text-emerald-800 leading-relaxed">
          <p className="font-semibold">Note:</p>
          <p>
            This is about your current health cover, not the optional post-birth complications
            cover we&apos;ll discuss later.
          </p>
        </div>
      </div>

      <button
        type="submit"
        disabled={!selectedValue || loading}
        className="w-full h-14 lg:h-16 rounded-full bg-[#9333EA] text-white font-semibold text-base lg:text-lg transition disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#7E2DCC] focus:outline-none focus:ring-4 focus:ring-[#9333EA]/25 flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <span aria-hidden="true" className="size-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            Completing...
          </>
        ) : (
          "Complete Setup"
        )}
      </button>
    </form>
  );
}