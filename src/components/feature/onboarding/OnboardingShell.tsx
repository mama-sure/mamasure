
"use client";

import * as React from "react";
import { ArrowLeft, X } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/utils";

type Direction = "forward" | "back";

interface OnboardingShellProps {
  children: React.ReactNode;
  currentStep: string;
  completedSteps: string[];
  direction: Direction;
  showBack: boolean;
  onBack: () => void;
  className?: string;
}

const STEP_ORDER: string[] = [
  "stage",
  "timeline",
  "needs",
  "welcome",
  "trimester",
  "edd",
  "cover",
  "hospital",
  "goal",
  "strategy",
  "frequency",
  "target-date",
  "review",
  "protect",
  "pay",
  "done",
];

interface StepperProps {
  currentStep: string;
  completedSteps: string[];
}

function Stepper({
  currentStep,
  completedSteps,
}: StepperProps) {
  const currentIndex = STEP_ORDER.indexOf(currentStep);
  const stepsToShow = STEP_ORDER.slice(
    0,
    Math.max(0, currentIndex + 1)
  );

  return (
    <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#7B19E6]">
      {stepsToShow.map((step, index) => (
        <React.Fragment key={step}>
          {index > 0 && (
            <span
              className="mx-1 text-[#D1D5DB]"
              aria-hidden="true"
            >
              &rsaquo;
            </span>
          )}

          <span
            className={cn(
              completedSteps.includes(step) || step === currentStep
                ? "text-[#7B19E6]"
                : "text-[#A1A1AA]"
            )}
          >
            {step.charAt(0).toUpperCase() + step.slice(1)}
          </span>
        </React.Fragment>
      ))}
    </div>
  );
}

export function OnboardingShell({
  children,
  currentStep,
  completedSteps,
  direction,
  showBack,
  onBack,
  className,
}: OnboardingShellProps) {
  return (
    <div
      data-direction={direction}
      className={cn(
        "min-h-[100dvh] bg-white text-[#334155]",
        className
      )}
    >
      <header className="px-[22px] pb-3 pt-[max(18px,env(safe-area-inset-top))] lg:hidden">
        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#7B19E6]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#7B19E6]" />
          Your journey
        </div>

        <Stepper
          currentStep={currentStep}
          completedSteps={completedSteps}
        />

        <div className="mt-3 flex items-center justify-between">
          {showBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Back"
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-[12px] font-semibold text-[#7B19E6] outline-none hover:bg-[#F6EEFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B19E6]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
          )}

          <Link
            href="/"
            aria-label="Mama Sure home"
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold tracking-[0.14em] text-[#101B4D] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E92B86]"
          >
            <X
              className="h-3 w-3"
              aria-hidden="true"
            />
            Start over
          </Link>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-[22px] pb-7 pt-5 sm:px-10 lg:px-0 lg:pb-0 lg:pt-0">
        {children}
      </div>
    </div>
  );
}