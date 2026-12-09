"use client";

import { useEffect, useState, FormEvent } from "react";
import { CalendarIcon, CheckBadgeIcon } from "./PregnantIcons";
import { saveEDD } from "@/features/onboarding/pregnant/services/pregnant.api";

interface EDDSelectionProps {
  selectedValue: string | null;
  onSelect: (value: string) => void;
  onContinue: () => void;
  loading?: boolean;
  error?: string;
}

export function EDDSelection({
  selectedValue,
  onSelect,
  onContinue,
  loading = false,
  error,
}: EDDSelectionProps) {
  const [errorState, setErrorState] = useState("");
  const [minDate, setMinDate] = useState("");
  const [maxDate, setMaxDate] = useState("");

  useEffect(() => {
    const today = new Date();
    const oneYearFromNow = new Date(today.getTime() + 365 * 24 * 60 * 60 * 1000);
    setMinDate(today.toISOString().split("T")[0]);
    setMaxDate(oneYearFromNow.toISOString().split("T")[0]);
  }, []);

  const formattedDate = selectedValue
    ? new Date(selectedValue).toLocaleDateString("en-KE", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;

    setErrorState("");
    if (!selectedValue) {
      setErrorState("Please select your expected delivery date");
      return;
    }

    try {
      await saveEDD({ edd: selectedValue });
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
          When is your expected delivery date?
        </span>
      </div>

      {/* Hero */}
      <div className="space-y-3 sm:space-y-4 text-center sm:text-left">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#111827] leading-tight">
          When is your expected delivery date?
        </h1>
        <p className="text-base sm:text-lg text-[#4B5563] max-w-xl mx-auto sm:mx-0">
          This helps us give accurate cost estimates and a realistic savings plan.
        </p>
      </div>

      {/* Date Picker Card */}
      <div className="rounded-2xl bg-[#F3E8FF] border border-[#9333EA]/20 p-5 sm:p-6">
        <label className="block text-sm font-medium text-[#9333EA] mb-3">
          Select your expected delivery date
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
            <CalendarIcon className="size-5 text-[#9333EA]" />
          </div>
          <input
            type="date"
            value={selectedValue || ""}
            onChange={(e) => onSelect(e.target.value)}
            min={minDate}
            max={maxDate}
            className="w-full pl-12 pr-4 py-4 text-base text-black bg-white border-2 border-[#9333EA]/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#9333EA]/20 focus:border-[#9333EA]"
            style={{ color: "#000" }}
          />
          {formattedDate && (
            <div className="mt-4 p-4 rounded-xl bg-white border border-neutral-200">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <CheckBadgeIcon className="size-5" />
                </div>
                <div>
                  <p className="text-sm text-neutral-600">Selected delivery date</p>
                  <p className="text-base font-semibold text-emerald-800">{formattedDate}</p>
                </div>
              </div>
            </div>
          )}
        </div>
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