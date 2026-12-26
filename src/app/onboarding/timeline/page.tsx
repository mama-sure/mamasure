"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  Check,
  CircleHelp,
} from "lucide-react";

import { useOnboardingDraft } from "@/store/onboarding";
import { OnboardingShell } from "@/components/feature/onboarding/OnboardingShell";
import { Button } from "@/components/ui";

type TimelineOption = {
  id: string;
  label: string;
  description: string;
  icon: "calendar" | "help";
};

const OPTIONS: TimelineOption[] = [
  {
    id: "3",
    label: "Within 3 months",
    description: "I'm hoping to start soon.",
    icon: "calendar",
  },
  {
    id: "6",
    label: "3 – 6 months",
    description: "I want a little more time to prepare.",
    icon: "calendar",
  },
  {
    id: "12",
    label: "6 – 12 months",
    description: "I'm planning ahead for the coming year.",
    icon: "calendar",
  },
  {
    id: "24",
    label: "12 – 24 months",
    description: "I'm taking my time to get ready.",
    icon: "calendar",
  },
  {
    id: "0",
    label: "Not sure yet",
    description: "I'd like to explore my options first.",
    icon: "help",
  },
];

export default function TimelinePage() {
  const router = useRouter();

  const { timelineMonths, set } = useOnboardingDraft();

  const handleSelect = useCallback(
    (id: string) => {
      set({ timelineMonths: id });
    },
    [set],
  );

  const handleContinue = useCallback(() => {
    if (!timelineMonths) return;

    router.push("/onboarding/needs");
  }, [timelineMonths, router]);

  const handleBack = useCallback(() => {
    router.push("/onboarding/stage");
  }, [router]);

  return (
    <OnboardingShell
      currentStep="timeline"
      completedSteps={["stage"]}
      direction="forward"
      showBack
      onBack={handleBack}
    >
      <section className="flex min-h-full flex-1 flex-col">
        <div className="mx-auto flex w-full max-w-xl flex-1 flex-col">
          {/* Introduction */}
          <header className="mb-7 sm:mb-9">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#7B19E6]/15 bg-[#F6EEFF] px-3.5 py-2">
              <span className="h-2 w-2 rounded-full bg-[#7B19E6]" />

              <span className="text-[10px] font-bold uppercase tracking-[1.4px] text-[#7B19E6]">
                Preparing for pregnancy
              </span>
            </div>

            <h1 className="max-w-lg text-balance text-[27px] font-bold leading-[1.2] tracking-[-0.8px] text-[#101B4D] sm:text-[32px]">
              When would you like to start trying for a baby?
            </h1>

            <p className="mt-3 max-w-md text-[13px] leading-6 text-[#64748B] sm:text-[14px]">
              There&apos;s no right or wrong answer. This helps us build a
              savings plan around the time you&apos;re comfortable with.
            </p>
          </header>

          {/* Timeline selection */}
          <div
            role="radiogroup"
            aria-label="When would you like to start trying for a baby?"
            className="space-y-3"
          >
            {OPTIONS.map((option, index) => {
              const selected = timelineMonths === option.id;

              const Icon =
                option.icon === "help" ? CircleHelp : CalendarDays;

              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => handleSelect(option.id)}
                  className={[
                    "group flex w-full items-center gap-3.5 rounded-[18px] border-2 p-3.5 text-left",
                    "transition-all duration-200 ease-out",
                    "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#7B19E6]/15",
                    "active:scale-[0.985]",
                    selected
                      ? "border-[#7B19E6] bg-[#F6EEFF] shadow-[0_8px_24px_-16px_rgba(123,25,230,0.45)]"
                      : "border-[#E9E3F1] bg-white hover:border-[#CBB8E5] hover:bg-[#FDFCFF]",
                  ].join(" ")}
                  style={{
                    animationDelay: `${index * 45}ms`,
                  }}
                >
                  {/* Option icon */}
                  <span
                    className={[
                      "flex h-12 w-12 shrink-0 items-center justify-center rounded-[15px]",
                      "transition-colors duration-200",
                      selected
                        ? "bg-white text-[#7B19E6]"
                        : "bg-[#F6EEFF] text-[#7B19E6] group-hover:bg-[#F0E5FF]",
                    ].join(" ")}
                  >
                    <Icon
                      className="h-[21px] w-[21px]"
                      strokeWidth={1.8}
                    />
                  </span>

                  {/* Option text */}
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-bold leading-5 text-[#101B4D] sm:text-[14px]">
                      {option.label}
                    </span>

                    <span className="mt-0.5 block text-[11px] leading-5 text-[#64748B] sm:text-[12px]">
                      {option.description}
                    </span>
                  </span>

                  {/* Selection indicator */}
                  <span
                    className={[
                      "flex h-[23px] w-[23px] shrink-0 items-center justify-center rounded-full border-2",
                      "transition-all duration-200",
                      selected
                        ? "border-[#7B19E6] bg-[#7B19E6] text-white"
                        : "border-[#DCD6E7] bg-white text-transparent group-hover:border-[#B99BDA]",
                    ].join(" ")}
                  >
                    {selected && (
                      <Check
                        className="h-3.5 w-3.5"
                        strokeWidth={3}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Reassurance */}
          <div className="mt-5 flex items-start gap-2.5 rounded-[15px] bg-[#FBF8FF] px-4 py-3.5">
            <CircleHelp className="mt-0.5 h-4 w-4 shrink-0 text-[#7B19E6]" />

            <p className="text-[11px] leading-5 text-[#64748B]">
              Your timeline isn&apos;t a commitment. You can adjust your
              plans as your circumstances change.
            </p>
          </div>

          {/* Bottom actions */}
          <div className="mt-auto border-t border-[#F0EDF4] pt-5 sm:pt-6">
            <Button
              type="button"
              onClick={handleContinue}
              disabled={!timelineMonths}
              className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-full bg-[#7B19E6] text-[14px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(123,25,230,0.65)] transition-all hover:bg-[#6812CA] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </Button>

            <p className="mt-3 text-center text-[10px] leading-5 text-[#94A3B8]">
              Your information is kept private and secure.
            </p>
          </div>
        </div>
      </section>
    </OnboardingShell>
  );
}