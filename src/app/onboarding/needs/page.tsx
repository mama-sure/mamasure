
"use client";

import { useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  ShieldCheck,
  Stethoscope,
  Baby,
  BedDouble,
  Heart,
  BriefcaseMedical,
} from "lucide-react";

import { useOnboardingDraft } from "@/store/onboarding";
import { OnboardingShell } from "@/components/feature/onboarding/OnboardingShell";
import { Button } from "@/components/ui";

type NeedOption = {
  id: string;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
};

const NEEDS: NeedOption[] = [
  {
    id: "antenatal",
    label: "Antenatal Clinic",
    description: "Check-ups, scans and care during pregnancy.",
    icon: Stethoscope,
  },
  {
    id: "delivery",
    label: "Delivery",
    description: "Prepare for labour and delivery expenses.",
    icon: Baby,
  },
  {
    id: "hospital-stay",
    label: "Hospital Stay",
    description: "Maternity ward and hospital accommodation.",
    icon: BedDouble,
  },
  {
    id: "postnatal",
    label: "Postnatal care",
    description: "Recovery, check-ups and care after birth.",
    icon: Heart,
  },
  {
    id: "emergency-buffer",
    label: "Emergency buffer",
    description: "A little extra for unexpected expenses.",
    icon: BriefcaseMedical,
  },
];

type NeedsPageProps = {
  afterBaby?: boolean;
};

export default function NeedsPage({
  afterBaby = false,
}: NeedsPageProps) {
  const router = useRouter();
  const { needs, set } = useOnboardingDraft();

  const options = useMemo(
    () =>
      afterBaby
        ? NEEDS
        : NEEDS.filter((item) => item.id !== "emergency-buffer"),
    [afterBaby],
  );

  const selectedNeeds = useMemo(
    () => options.filter((option) => needs.includes(option.id)),
    [needs, options],
  );

  const handleToggle = useCallback(
    (id: string) => {
      const updatedNeeds = needs.includes(id)
        ? needs.filter((item) => item !== id)
        : [...needs, id];

      set({ needs: updatedNeeds });
    },
    [needs, set],
  );

  const handleContinue = useCallback(() => {
    if (needs.length === 0) return;

    router.push("/onboarding/cover");
  }, [needs, router]);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  return (
    <OnboardingShell
      currentStep="needs"
      completedSteps={["stage"]}
      direction="forward"
      showBack
      onBack={handleBack}
    >
      <section className="mx-auto flex w-full max-w-2xl flex-1 flex-col">
        {/* Introduction */}
        <div className="mb-6 sm:mb-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#7B19E6]/15 bg-[#F6EEFF] px-3 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#7B19E6]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#7B19E6] sm:text-[11px]">
              Your maternity plan
            </span>
          </div>

          <h1 className="max-w-xl text-balance text-[26px] font-bold leading-[1.2] tracking-[-0.8px] text-[#101B4D] sm:text-[30px] sm:leading-[1.2] md:text-[34px]">
            What would you like to prepare for?
          </h1>

          <p className="mt-2 max-w-lg text-[14px] leading-6 text-[#64748B] sm:text-[15px]">
            Choose the areas you want your savings plan to cover. You can
            select more than one.
          </p>
        </div>

        {/* Selection count */}
        <div className="mb-3 flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-[#64748B] sm:text-[13px]">
            Select all that apply
          </span>

          <span
            aria-live="polite"
            className="rounded-full bg-[#F6EEFF] px-2.5 py-1 text-[11px] font-semibold text-[#7B19E6] sm:text-xs"
          >
            {selectedNeeds.length} selected
          </span>
        </div>

        {/* Options */}
        <div
          className="grid grid-cols-1 gap-3 sm:gap-3.5"
          role="group"
          aria-label="Maternity savings needs"
        >
          {options.map((option) => {
            const selected = needs.includes(option.id);
            const Icon = option.icon;

            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={selected}
                onClick={() => handleToggle(option.id)}
                className={[
                  "group relative flex w-full items-center gap-3.5 rounded-2xl border p-4 text-left",
                  "min-h-[88px] touch-manipulation",
                  "transition-[border-color,background-color,box-shadow,transform] duration-200",
                  "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#7B19E6]/15",
                  "active:scale-[0.99]",
                  selected
                    ? "border-[#7B19E6] bg-[#F8F2FF] shadow-[0_3px_14px_rgba(123,25,230,0.08)]"
                    : "border-[#E8EAF0] bg-white hover:border-[#C9A8F0] hover:bg-[#FCFAFF]",
                ].join(" ")}
              >
                {/* Icon */}
                <span
                  className={[
                    "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
                    "transition-colors duration-200 sm:h-[50px] sm:w-[50px]",
                    selected
                      ? "bg-[#7B19E6] text-white"
                      : "bg-[#F6EEFF] text-[#7B19E6] group-hover:bg-[#F0E3FF]",
                  ].join(" ")}
                >
                  <Icon
                    className="h-[21px] w-[21px] sm:h-[22px] sm:w-[22px]"
                    strokeWidth={1.8}
                  />
                </span>

                {/* Text */}
                <span className="min-w-0 flex-1 py-0.5">
                  <span
                    className={[
                      "block text-[14px] font-bold leading-5 sm:text-[15px]",
                      selected ? "text-[#7B19E6]" : "text-[#101B4D]",
                    ].join(" ")}
                  >
                    {option.label}
                  </span>

                  <span className="mt-1 block text-[12px] leading-[1.5] text-[#64748B] sm:text-[13px]">
                    {option.description}
                  </span>
                </span>

                {/* Selection indicator */}
                <span
                  className={[
                    "flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border",
                    "transition-all duration-200",
                    selected
                      ? "border-[#7B19E6] bg-[#7B19E6] text-white"
                      : "border-[#D5D9E2] bg-white text-transparent group-hover:border-[#B58BE8]",
                  ].join(" ")}
                  aria-hidden="true"
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
              </button>
            );
          })}
        </div>

        {/* Reassurance */}
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#EDE5F7] bg-[#FCFAFF] px-3.5 py-3 sm:mt-6 sm:px-4">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-[#7B19E6]"
            strokeWidth={1.8}
          />

          <p className="text-[11px] leading-[1.6] text-[#64748B] sm:text-xs">
            Your selections help us shape a savings plan around the care
            you need. You can review and update your plan later.
          </p>
        </div>

        {/* Continue */}
        <div className="mt-auto pt-6 sm:pt-8">
          <Button
            type="button"
            onClick={handleContinue}
            disabled={needs.length === 0}
            className={[
              "flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl",
              "bg-[#7B19E6] px-5 text-sm font-semibold text-white",
              "shadow-[0_5px_16px_rgba(123,25,230,0.18)]",
              "transition-all duration-200",
              "hover:bg-[#6914C8] hover:shadow-[0_7px_20px_rgba(123,25,230,0.23)]",
              "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#7B19E6]/20",
              "disabled:cursor-not-allowed disabled:bg-[#D9C9EB] disabled:shadow-none",
              "sm:min-h-[54px] sm:text-[15px]",
            ].join(" ")}
          >
            Continue
            <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
          </Button>

          <p className="mt-3 text-center text-[11px] text-[#94A3B8]">
            You can change these selections later.
          </p>
        </div>
      </section>
    </OnboardingShell>
  );
}