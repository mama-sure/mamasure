"use client";

import { useState, FormEvent } from "react";
import { HospitalIcon, CheckBadgeIcon } from "./PreparingIcons";
import type { HospitalOption } from "@/features/onboarding/types/preparing";
import { HOSPITAL_OPTIONS } from "@/features/onboarding/types/preparing";
import { saveHospital } from "@/features/onboarding/services/preparing.api";

interface HospitalSelectionProps {
  selectedValue: string | null;
  onSelect: (value: string | null) => void;
  onContinue: () => void;
  onSkip: () => void;
  loading?: boolean;
  error?: string;
}

export function HospitalSelection({
  selectedValue,
  onSelect,
  onContinue,
  onSkip,
  loading = false,
  error: propError,
}: HospitalSelectionProps) {
  const [error, setError] = useState("");

  const isSelected = (value: string) => selectedValue === value;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;

    setError("");
    try {
      await saveHospital({ hospital_id: selectedValue });
      onContinue();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save. Please try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <span className="inline-flex items-center rounded-full bg-[#F3E8FF] px-3 py-1 text-sm font-medium text-[#9333EA]">
        Choose your delivery hospital
      </span>

      <div className="space-y-2">
        <h1 className="text-2xl lg:text-3xl font-bold text-[#111827] leading-tight">
          Where would you like to deliver?
        </h1>
        <p className="text-base text-[#4B5563]">
          Select from our partner network hospitals. This is optional - you can choose later.
        </p>
      </div>

      <div className="space-y-3" role="radiogroup" aria-label="Hospital options">
        {HOSPITAL_OPTIONS.map((option) => {
          const selected = isSelected(option.id);

          return (
            <label
              key={option.id}
              className={`relative flex cursor-pointer items-center gap-4 rounded-xl border-2 p-4 transition-all duration-200 ${
                selected
                  ? "bg-[#F3E8FF] border-[#9333EA] shadow-[0_0_0_1px_#9333EA]"
                  : "bg-white border-neutral-200 hover:border-[#9333EA]/50 hover:bg-[#FAF5FF]"
              }`}
            >
              <input
                type="radio"
                name="hospital"
                value={option.id}
                checked={selected}
                onChange={() => onSelect(option.id)}
                className="peer sr-only"
                aria-label={option.name}
              />

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F3E8FF] text-[#9333EA]">
                <HospitalIcon className="size-6" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-base font-semibold text-[#111827] truncate">{option.name}</span>
                  <span className="px-2 py-0.5 text-xs font-medium bg-[#F3E8FF] text-[#9333EA] rounded-full">
                    {option.tier}
                  </span>
                </div>
                <p className="text-sm text-[#4B5563] truncate">{option.location}</p>
              </div>

              <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                selected
                  ? "bg-[#9333EA] border-[#9333EA] text-white"
                  : "border-neutral-300 text-transparent"
              }`}>
                {selected && <CheckBadgeIcon className="size-4" />}
              </div>
            </label>
          );
        })}
      </div>

      <div className="pt-2 border-t border-neutral-200">
        <button
          type="button"
          onClick={onSkip}
          disabled={loading}
          className="w-full h-12 rounded-full border border-neutral-300 text-neutral-600 font-medium text-sm transition hover:bg-neutral-50 focus:outline-none focus:ring-4 focus:ring-neutral-200 disabled:opacity-50"
        >
          Skip for now - Choose later
        </button>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600 text-center">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={!selectedValue || loading}
        className="w-full h-14 lg:h-16 rounded-full bg-[#9333EA] text-white font-semibold text-base lg:text-lg transition disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#7E2DCC] focus:outline-none focus:ring-4 focus:ring-[#9333EA]/25 flex items-center justify-center gap-2"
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
    </form>
  );
}