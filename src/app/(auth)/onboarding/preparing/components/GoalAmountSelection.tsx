"use client";

import { useState, FormEvent, useEffect } from "react";
import { CheckBadgeIcon } from "./PreparingIcons";
import { GOAL_AMOUNT_OPTIONS } from "@/features/onboarding/types/preparing";
import { saveGoalAmount } from "@/features/onboarding/services/preparing.api";

interface GoalAmountSelectionProps {
  selectedValue: number | null;
  onSelect: (value: number) => void;
  onContinue: () => void;
  loading?: boolean;
  error?: string;
}

export function GoalAmountSelection({
  selectedValue,
  onSelect,
  onContinue,
  loading = false,
  error,
}: GoalAmountSelectionProps) {
  const [customAmount, setCustomAmount] = useState("");
  const [isCustomMode, setIsCustomMode] = useState(false);

  // Sync custom amount to parent when it changes
  useEffect(() => {
    if (isCustomMode && customAmount !== "") {
      const amount = parseInt(customAmount.replace(/,/g, ""), 10);
      if (!isNaN(amount) && amount > 0) {
        onSelect(amount);
      }
    }
  }, [customAmount, isCustomMode, onSelect]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;

    let amount = selectedValue;
    if (isCustomMode && customAmount) {
      amount = parseInt(customAmount.replace(/,/g, ""), 10);
    }

    if (!amount || amount <= 0) return;

    try {
      await saveGoalAmount({ goal_amount: amount });
      onContinue();
    } catch (err) {
      // Error handled by parent
    }
  };

  const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, "");
    setCustomAmount(value);
  };

  const handleCustomFocus = () => {
    if (!isCustomMode) {
      setIsCustomMode(true);
      onSelect(0); // Signal custom mode to parent
    }
  };

  const handleOptionSelect = (value: number) => {
    setIsCustomMode(false);
    setCustomAmount("");
    onSelect(value);
  };

  const isReadyToSubmit =
    (selectedValue !== null && selectedValue > 0) ||
    (isCustomMode && customAmount !== "" && parseInt(customAmount.replace(/,/g, ""), 10) > 0);

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <span className="inline-flex items-center rounded-full bg-[#F3E8FF] px-3 py-1 text-sm font-medium text-[#9333EA]">
        SET YOUR MATERNITY GOAL
      </span>

      <div className="space-y-2">
        <h1 className="text-2xl lg:text-3xl font-bold text-[#111827] leading-tight">
          Set your maternity goal
        </h1>
        <p className="text-base text-[#4B5563] max-w-2xl">
          Based on your selections, here is an estimated range of maternity costs in Kenya. 
          These are approximate figures, not a hospital quotation.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" role="radiogroup" aria-label="Goal amount options">
        {GOAL_AMOUNT_OPTIONS.map((option) => {
          // Always a real boolean: `option.isCustom` is undefined on regular options,
          // and letting that leak into `checked` caused the uncontrolled -> controlled warning.
          const isCustom = Boolean(option.isCustom);
          const isActive = isCustom ? isCustomMode : selectedValue === option.value;

          return (
            <label
              key={option.value}
              className={`relative flex cursor-pointer flex-col items-start gap-3 rounded-2xl border-2 p-5 transition-all duration-200 ${
                isActive
                  ? "bg-[#F3E8FF] border-[#9333EA] shadow-[0_0_0_1px_#9333EA]"
                  : "bg-white border-neutral-200 hover:border-[#9333EA]/50 hover:bg-[#FAF5FF]"
              }`}
            >
              <input
                type="radio"
                name="goalAmount"
                value={option.value.toString()}
                checked={isActive}
                onChange={() => {
                  if (isCustom) {
                    setIsCustomMode(true);
                    onSelect(0); // Signal custom mode
                  } else {
                    handleOptionSelect(option.value);
                  }
                }}
                className="peer sr-only"
                aria-label={option.label}
              />

              <div className="flex w-full items-start justify-between gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F3E8FF] text-[#9333EA]">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                  </svg>
                </div>

                <div
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                    isActive
                      ? "bg-[#9333EA] border-[#9333EA] text-white"
                      : "border-neutral-300 text-transparent"
                  }`}
                >
                  {isActive && <CheckBadgeIcon className="size-4" />}
                </div>
              </div>

              <div className="w-full">
                <h3 className="text-base font-semibold text-[#111827]">{option.label}</h3>
                {isCustom && (
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-sm text-[#9333EA] font-medium">KES</span>
                    <input
                      type="text"
                      value={customAmount}
                      onChange={handleCustomChange}
                      onFocus={handleCustomFocus}
                      placeholder="Enter amount"
                      className="flex-1 px-3 py-2 text-base text-black bg-white border-2 border-[#9333EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9333EA]/20"
                      inputMode="numeric"
                      style={{ color: "#000" }}
                    />
                  </div>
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

      <button
        type="submit"
        disabled={!isReadyToSubmit || loading}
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