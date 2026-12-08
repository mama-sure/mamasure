"use client";

import { useState, FormEvent } from "react";
import { CheckBadgeIcon, StethoscopeIcon, DeliveryIcon, HospitalIcon, MotherBabyIcon } from "./PreparingIcons";
import { getServiceIcon } from "./PreparingIcons";
import type { ServiceOption, ServiceOptionConfig } from "@/features/preparing/types/preparing";
import { SERVICE_OPTIONS } from "@/features/preparing/types/preparing";
import { saveServices } from "@/features/preparing/services/preparing.api";

interface ServiceMultiSelectProps {
  selectedValues: ServiceOption[];
  onToggle: (value: ServiceOption) => void;
  onContinue: () => void;
  loading?: boolean;
}

export function ServiceMultiSelect({
  selectedValues,
  onToggle,
  onContinue,
  loading = false,
}: ServiceMultiSelectProps) {
  const [error, setError] = useState("");

  const isSelected = (value: ServiceOption) => selectedValues.includes(value);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;

    setError("");
    try {
      await saveServices({ services: selectedValues });
      onContinue();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save. Please try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl lg:text-3xl font-bold text-[#111827] leading-tight">
          What would you like to prepare for?
        </h1>
        <p className="text-base text-[#4B5563]">
          You can select as many as apply.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" role="group" aria-label="Service options">
        {SERVICE_OPTIONS.map((option: ServiceOptionConfig) => {
          const selected = isSelected(option.value);
          const Icon = getServiceIcon(option.icon);

          return (
            <label
              key={option.value}
              className={`relative flex cursor-pointer flex-col items-start gap-3 rounded-2xl border-2 p-5 transition-all duration-200 ${
                selected
                  ? "bg-[#F3E8FF] border-[#9333EA] shadow-[0_0_0_1px_#9333EA]"
                  : "bg-white border-neutral-200 hover:border-[#9333EA]/50 hover:bg-[#FAF5FF]"
              }`}
            >
              <input
                type="checkbox"
                name="services"
                value={option.value}
                checked={selected}
                onChange={() => {
                  onToggle(option.value);
                  setError("");
                }}
                className="peer sr-only"
                aria-label={option.label}
              />

              <div className="flex w-full items-start justify-between gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F3E8FF] text-[#9333EA]">
                  <Icon />
                </div>

                <div
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                    selected
                      ? "bg-[#9333EA] border-[#9333EA] text-white"
                      : "border-neutral-300 text-transparent"
                  }`}
                >
                  {selected && <CheckBadgeIcon className="size-4" />}
                </div>
              </div>

              <div className="w-full">
                <h3 className="text-base font-semibold text-[#111827]">{option.label}</h3>
                <p className="mt-1 text-sm text-[#4B5563] leading-relaxed">{option.description}</p>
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
        disabled={loading}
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