"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, FormEvent } from "react";
import { CheckBadgeIcon, CalendarIcon } from "./PreparingIcons";
import type { TargetDateOption } from "@/features/onboarding/types/preparing";
import { TARGET_DATE_OPTIONS } from "@/features/onboarding/types/preparing";
import { saveTargetDate } from "@/features/onboarding/services/preparing.api";

interface TargetDateSelectionProps {
  selectedValue: TargetDateOption;
  targetDate: string | null;
  onSelect: (value: TargetDateOption) => void;
  onDateChange: (date: string | null) => void;
  onContinue: () => void;
  onSkip: () => void;
  loading?: boolean;
  error?: string;
}

export function TargetDateSelection({
  selectedValue,
  targetDate,
  onSelect,
  onDateChange,
  onContinue,
  onSkip,
  loading = false,
  error,
}: TargetDateSelectionProps) {
  const [errorState, setErrorState] = useState("");
  const [minDate, setMinDate] = useState("");
  const [maxDate, setMaxDate] = useState("");

  useEffect(() => {
    const today = new Date();
    const oneYearFromNow = new Date(today.getTime() + 365 * 24 * 60 * 60 * 1000);
    setMinDate(today.toISOString().split("T")[0]);
    setMaxDate(oneYearFromNow.toISOString().split("T")[0]);
  }, []);

  const isSelected = (value: TargetDateOption) => selectedValue === value;
  const showDatePicker = selectedValue === "set_date";

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;

    setErrorState("");
    if (showDatePicker && !targetDate) {
      setErrorState("Please select a target date");
      return;
    }

    try {
      await saveTargetDate({ target_date: showDatePicker ? targetDate : null, target_date_option: selectedValue });
      onContinue();
    } catch (err) {
      setErrorState(err instanceof Error ? err.message : "Failed to save. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <span className="inline-flex items-center rounded-full bg-[#F3E8FF] px-3 py-1 text-sm font-medium text-[#9333EA]">
        CHOOSE YOUR TARGET DATE
      </span>

      <div className="space-y-2">
        <h1 className="text-2xl lg:text-3xl font-bold text-[#111827] leading-tight">
          Choose your target date
        </h1>
        <p className="text-base text-[#4B5563]">
          Optional - you can always add one later.
        </p>
      </div>

      <div className="space-y-3" role="radiogroup" aria-label="Target date options">
        {TARGET_DATE_OPTIONS.map((option) => {
          const selected = isSelected(option.value);

          return (
            <label
              key={option.value}
              className={`relative flex cursor-pointer items-center gap-4 rounded-xl border-2 p-4 transition-all duration-200 ${selected ? "bg-[#F3E8FF] border-[#9333EA] shadow-[0_0_0_1px_#9333EA]" : "bg-white border-neutral-200 hover:border-[#9333EA]/50 hover:bg-[#FAF5FF]"}`}
            >
              <input
                type="radio"
                name="targetDateOption"
                value={option.value}
                checked={selected}
                onChange={() => {
                  onSelect(option.value);
                  if (option.value === "decide_later") {
                    onDateChange(null);
                  }
                }}
                className="peer sr-only"
                aria-label={option.label}
              />

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F3E8FF] text-[#9333EA]">
                <CalendarIcon className="size-5" />
              </div>

              <div className="flex-1">
                <span className="text-base font-medium text-[#111827]">{option.label}</span>
                <p className="text-sm text-[#4B5563]">{option.description}</p>
              </div>

              <div className="flex h-6 w-6 shrink-0 items-center justify-center">
                {selected ? (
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

      {showDatePicker && (
        <div className="mt-4 p-4 rounded-xl bg-[#F3E8FF] border border-[#9333EA]/20">
          <label className="block text-sm font-medium text-[#9333EA] mb-2">
            Select your target date
          </label>
          <input
            type="date"
            value={targetDate || ""}
            onChange={(e) => onDateChange(e.target.value)}
            min={minDate}
            max={maxDate}
            className="w-full px-4 py-3 text-base text-black bg-white border-2 border-[#9333EA]/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9333EA]/20 focus:border-[#9333EA]"
            style={{ color: "#000" }}
          />
          {targetDate && (
            <p className="mt-2 text-sm text-[#9333EA] font-medium">
              Selected: <strong>{new Date(targetDate).toLocaleDateString("en-KE", { year: "numeric", month: "long", day: "numeric" })}</strong>
            </p>
          )}
        </div>
      )}

      {(error || errorState) && (
        <p role="alert" className="text-sm text-red-600 text-center">
          {error || errorState}
        </p>
      )}

      <div className="space-y-3">
        <button
          type="button"
          onClick={onSkip}
          disabled={loading}
          className="w-full h-12 rounded-full border border-neutral-300 text-neutral-600 font-medium text-sm transition hover:bg-neutral-50 focus:outline-none focus:ring-4 focus:ring-neutral-200 disabled:opacity-50"
        >
          Skip for now - Decide later
        </button>

        <button
          type="submit"
          disabled={showDatePicker && !targetDate || !selectedValue || loading}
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
      </div>
    </form>
  );
}