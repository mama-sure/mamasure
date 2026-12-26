
"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ShieldCheck } from "lucide-react";

import { OnboardingShell } from "@/components/feature/onboarding/OnboardingShell";
import { ChoiceCard } from "@/components/feature/onboarding/ChoiceCard";
import { useOnboardingDraft } from "@/store/onboarding";

const OPTIONS = [
  {
    id: "YES",
    label: "Yes",
    emoji: "🛡️",
    description: "I already have health cover.",
  },
  {
    id: "NO",
    label: "No",
    emoji: "🙋‍♀️",
    description: "I don't have health cover right now.",
  },
  {
    id: "NOT_SURE",
    label: "Not sure",
    emoji: "🤷‍♀️",
    description: "I'm not certain about my cover.",
  },
] as const;

type HealthCover = (typeof OPTIONS)[number]["id"];

export default function CoverPage() {
  const router = useRouter();

  const { stage, healthCover, set } = useOnboardingDraft();

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSelect = useCallback(
    (id: string) => {
      if (isSubmitting) return;

      const selectedOption = OPTIONS.find((option) => option.id === id);

      if (!selectedOption) return;

      set({ healthCover: selectedOption.id });
    },
    [isSubmitting, set],
  );

  const handleBack = useCallback(() => {
    if (stage === "pregnant") {
      router.push("/onboarding/edd");
      return;
    }

    router.push("/onboarding/needs");
  }, [router, stage]);

  const goNext = useCallback(() => {
    if (!stage || !healthCover || isSubmitting) return;

    setIsSubmitting(true);

    // Persist the answer in the central onboarding draft.
    // Health-data consent must be collected separately.
    set({
      healthCover: healthCover as HealthCover,
    });

    router.push("/onboarding/strategy");
  }, [healthCover, isSubmitting, router, set, stage]);

  const completedSteps =
    stage === "pregnant"
      ? ["stage", "welcome", "trimester", "edd"]
      : stage === "after"
        ? ["stage", "goal", "needs"]
        : ["stage", "timeline", "needs"];

  return (
    <OnboardingShell
      currentStep="cover"
      completedSteps={completedSteps}
      direction="forward"
      showBack
      onBack={handleBack}
    >
      <section className="flex flex-1 flex-col">
        <div className="mx-auto w-full max-w-2xl">
          {/* Heading */}
          <div className="mb-8">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F6EEFF]">
              <ShieldCheck
                className="h-6 w-6 text-[#7B19E6]"
                strokeWidth={1.8}
              />
            </div>

            <p className="mb-2 text-[11px] font-bold uppercase tracking-[1.5px] text-[#7B19E6]">
              Your health cover
            </p>

            <h1 className="text-balance text-[26px] font-bold leading-[1.2] tracking-[-0.7px] text-[#101B4D] sm:text-[30px]">
              Do you currently have health cover?
            </h1>

            <p className="mt-3 max-w-lg text-[14px] leading-6 text-[#64748B]">
              This helps us understand your current situation and recommend
              options that better suit your needs.
            </p>
          </div>

          {/* Health cover options */}
          <div className="space-y-3">
            {OPTIONS.map((option) => (
              <ChoiceCard
                key={option.id}
                id={option.id}
                emoji={option.emoji}
                label={option.label}
                description={option.description}
                checked={healthCover === option.id}
                onSelect={handleSelect}
              />
            ))}
          </div>

          {/* Clarification card */}
          <div className="mt-6 rounded-2xl border border-[#E9E3F1] bg-[#F8F6FB] p-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white">
                <ShieldCheck
                  className="h-4 w-4 text-[#7B19E6]"
                  strokeWidth={1.8}
                />
              </div>

              <div>
                <p className="text-[13px] font-semibold text-[#101B4D]">
                  A quick clarification
                </p>

                <p className="mt-1 text-[12px] leading-5 text-[#64748B]">
                  This is about your current health cover, not the optional
                  post-birth complications cover we&apos;ll discuss later.
                </p>
              </div>
            </div>
          </div>

          {/* Continue button */}
          <div className="mt-8">
            <button
              type="button"
              onClick={goNext}
              disabled={!stage || !healthCover || isSubmitting}
              className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-[#7B19E6] px-6 py-3.5 text-[14px] font-semibold text-white shadow-[0_8px_20px_rgba(123,25,230,0.18)] transition-all hover:bg-[#6814C7] hover:shadow-[0_10px_24px_rgba(123,25,230,0.24)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#7B19E6]/20 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-[#D8C7EB] disabled:shadow-none"
            >
              {isSubmitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Saving...
                </>
              ) : (
                <>
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <p className="mt-3 text-center text-[11px] leading-5 text-[#94A3B8]">
              Plan. Prepare. Protect.
            </p>
          </div>
        </div>
      </section>
    </OnboardingShell>
  );
}