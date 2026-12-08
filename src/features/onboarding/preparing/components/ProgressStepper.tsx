"use client";

import type { PreparingStep } from "@/features/onboarding/types/preparing";
import { STEP_LABELS } from "@/features/onboarding/types/preparing";

interface ProgressStepperProps {
  currentStep: PreparingStep;
  className?: string;
  style?: React.CSSProperties;
}

export function ProgressStepper({ 
  currentStep, 
  className,
  style,
}: ProgressStepperProps) {
  const steps: PreparingStep[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

  return (
    <nav
      className={`flex items-center gap-2 md:gap-4 ${className ?? ""}`}
      aria-label="Onboarding progress"
      style={style}
    >
      {steps.map((step, index) => {
        const isActive = step === currentStep;
        const isCompleted = step < currentStep;
        const isLast = index === steps.length - 1;

        return (
          <div key={step} className="flex flex-1 flex-col items-center gap-1.5">
            <div className="relative flex w-full items-center">
              <div
                className={`flex h-1.5 flex-1 transition-colors ${
                  isCompleted || isActive
                    ? "bg-[#9333EA]"
                    : "bg-neutral-200"
                }`}
              />
              {!isLast && (
                <div
                  className={`absolute left-full -translate-x-1/2 size-2.5 rounded-full border-2 transition-colors ${
                    isCompleted
                      ? "bg-[#9333EA] border-[#9333EA]"
                      : isActive
                      ? "bg-white border-[#9333EA]"
                      : "bg-white border-neutral-200"
                  }`}
                  aria-hidden="true"
                />
              )}
            </div>
            <span
              className={`text-xs font-medium transition-colors ${
                isActive
                  ? "text-[#9333EA]"
                  : isCompleted
                  ? "text-[#111827]"
                  : "text-neutral-500"
              }`}
            >
              {STEP_LABELS[step]}
            </span>
          </div>
        );
      })}
    </nav>
  );
}