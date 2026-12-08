"use client";

import { useState, FormEvent } from "react";
import { CalendarIcon, RadioSelectedIcon, RadioUnselectedIcon } from "./PreparingIcons";
import type { TimelineOption, TimelineOptionConfig } from "@/features/preparing/types/preparing";
import { TIMELINE_OPTIONS } from "@/features/preparing/types/preparing";
import { saveTimeline } from "@/features/preparing/services/preparing.api";

interface TimelineSelectionProps {
  selectedValue: TimelineOption | null;
  onSelect: (value: TimelineOption) => void;
  onContinue: () => void;
  loading?: boolean;
}

export function TimelineSelection({
  selectedValue,
  onSelect,
  onContinue,
  loading = false,
}: TimelineSelectionProps) {
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedValue || loading) return;

    setError("");
    try {
      await saveTimeline({ timeline: selectedValue });
      onContinue();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save. Please try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <span className="inline-flex items-center rounded-full bg-[#F3E8FF] px-3 py-1 text-sm font-medium text-[#9333EA]">
        Preparing for Pregnancy
      </span>

      <div className="space-y-2">
        <h1 className="text-2xl lg:text-3xl font-bold text-[#111827] leading-tight">
          When would you like to start trying for a baby?
        </h1>
        <p className="text-base text-[#4B5563]">
          This helps us tailor your plan to your timeline.
        </p>
      </div>

      <div className="space-y-3" role="radiogroup" aria-label="Timeline options">
        {TIMELINE_OPTIONS.map((option: TimelineOptionConfig) => (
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
              name="timeline"
              value={option.value}
              checked={selectedValue === option.value}
              onChange={() => {
                onSelect(option.value);
                setError("");
              }}
              className="peer sr-only"
              aria-label={option.label}
            />

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F3E8FF] text-[#9333EA]">
              <CalendarIcon />
            </div>

            <span className="flex-1 text-base font-medium text-[#111827]">{option.label}</span>

            <div className="flex h-6 w-6 shrink-0 items-center justify-center">
              {selectedValue === option.value ? (
                <RadioSelectedIcon className="text-[#9333EA]" />
              ) : (
                <RadioUnselectedIcon className="text-neutral-300 peer-checked:text-[#9333EA]" />
              )}
            </div>
          </label>
        ))}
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