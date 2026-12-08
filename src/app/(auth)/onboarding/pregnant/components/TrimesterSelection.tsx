"use client";

import { useState, FormEvent } from "react";
import { SeedlingIcon, HeartPulseIcon, BabyIcon, CheckBadgeIcon } from "./PregnantIcons";
import { getTrimesterIcon } from "./PregnantIcons";
import type { TrimesterOption, TrimesterConfig } from "@/features/onboarding/pregnant/types/pregnant";
import { TRIMESTER_OPTIONS } from "@/features/onboarding/pregnant/types/pregnant";
import { saveTrimester } from "@/features/onboarding/pregnant/services/pregnant.api";

interface TrimesterSelectionProps {
  selectedValue: TrimesterOption | null;
  onSelect: (value: TrimesterOption) => void;
  onContinue: () => void;
  loading?: boolean;
  error?: string;
}

export function TrimesterSelection({
  selectedValue,
  onSelect,
  onContinue,
  loading = false,
  error,
}: TrimesterSelectionProps) {
  const [errorState, setErrorState] = useState("");

  const isSelected = (value: TrimesterOption) => selectedValue === value;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedValue || loading) return;

    setErrorState("");
    try {
      await saveTrimester({ trimester: selectedValue as "first" | "second" | "third" });
      onContinue();
    } catch (err) {
      setErrorState(err instanceof Error ? err.message : "Failed to save. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6 sm:space-y-8">
      {/* Context Badge */}
      <div className="text-center sm:text-left">
        <span className="inline-flex items-center rounded-full bg-[#F3E8FF] px-3 py-1 text-sm font-medium text-[#9333EA]">
          Which stage are you in?
        </span>
      </div>

      {/* Hero */}
      <div className="space-y-3 sm:space-y-4 text-center sm:text-left">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#111827] leading-tight">
          Which stage are you in?
        </h1>
        <p className="text-base sm:text-lg text-[#4B5563] max-w-xl mx-auto sm:mx-0">
          This helps us give accurate cost estimates and a realistic savings plan.
        </p>
      </div>

      {/* Trimester Cards - Responsive Grid */}
      <div className="space-y-3 sm:space-y-4" role="radiogroup" aria-label="Trimester options">
        {TRIMESTER_OPTIONS.map((option) => {
          const selected = isSelected(option.value);
          const Icon = getTrimesterIcon(option.icon);

          return (
            <label
              key={option.value}
              className={`relative group cursor-pointer flex items-center gap-4 rounded-2xl border-2 p-4 sm:p-5 transition-all duration-200 ${
                selected
                  ? "bg-[#F3E8FF] border-[#9333EA] shadow-[0_0_0_1px_#9333EA]"
                  : "bg-white border-neutral-200 hover:border-[#9333EA]/50 hover:bg-[#FAF5FF] hover:shadow-md hover:-translate-y-0.5"
              }`}
            >
              <input
                type="radio"
                name="trimester"
                value={option.value}
                checked={selected}
                onChange={() => onSelect(option.value)}
                className="peer sr-only"
                aria-label={option.label}
              />

              {/* Icon Circle */}
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F3E8FF] text-[#9333EA] group-hover:bg-[#9333EA] group-hover:text-white transition-colors duration-200">
                <Icon className="size-6" />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-base sm:text-lg font-semibold text-[#111827]">{option.label}</span>
                  <span className="px-2 py-0.5 text-xs font-medium bg-[#F3E8FF] text-[#9333EA] rounded-full">
                    {option.weeks}
                  </span>
                </div>
                <p className="text-sm text-[#4B5563] mt-1 leading-relaxed">{option.description}</p>
              </div>

              {/* Selection Indicator */}
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200 group-hover:border-[#9333EA]/50">
                {selected ? (
                  <CheckBadgeIcon className="size-4 text-white" />
                ) : (
                  <div className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-neutral-300 transition-colors">
                    <div className="h-2 w-2 rounded-full bg-transparent group-hover:bg-neutral-400 transition-colors" />
                  </div>
                )}
              </div>

              {/* Selected overlay */}
              {selected && (
                <div className="absolute inset-0 rounded-2xl bg-[#9333EA]/5 pointer-events-none" aria-hidden="true" />
              )}
            </label>
          );
        })}
      </div>

      {(error || errorState) && (
        <p role="alert" className="text-sm text-red-600 text-center sm:text-left">
          {error || errorState}
        </p>
      )}

      {/* Continue Button - Responsive */}
      <div className="pt-2 sm:pt-4">
        <button
          type="submit"
          disabled={!selectedValue || loading}
          className="w-full sm:w-auto mx-auto sm:mx-0 h-14 lg:h-16 rounded-full bg-[#9333EA] text-white font-semibold text-base lg:text-lg px-8 sm:px-10 transition disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#7E2DCC] focus:outline-none focus:ring-4 focus:ring-[#9333EA]/25 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <span aria-hidden="true" className="size-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              Saving...
            </>
          ) : (
            "Continue"
          )}
        </button>
      </div>
    </form>
  );
}