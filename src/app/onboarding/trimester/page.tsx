"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";

import { useOnboardingDraft } from "@/store/onboarding";
import { OnboardingShell } from "@/components/feature/onboarding/OnboardingShell";
import { ChoiceCard } from "@/components/feature/onboarding/ChoiceCard";

type Trimester = 1 | 2 | 3;

const TRIMESTERS: {
  id: Trimester;
  label: string;
  range: string;
  emoji: string;
}[] = [
  { id: 1, label: "First", range: "0–13 wks", emoji: "🌿" },
  { id: 2, label: "Second", range: "14–27 wks", emoji: "🌼" },
  { id: 3, label: "Third", range: "28+ wks", emoji: "🌳" },
];

export default function TrimesterPage() {
  const router = useRouter();
  const { trimester, set } = useOnboardingDraft();

  const handleSelect = useCallback(
    (id: string) => {
      const selectedTrimester = Number(id);

      if (
        selectedTrimester !== 1 &&
        selectedTrimester !== 2 &&
        selectedTrimester !== 3
      ) {
        return;
      }

      set({ trimester: selectedTrimester as Trimester });
      router.push("/onboarding/edd");
    },
    [router, set],
  );

  return (
    <OnboardingShell
      currentStep="trimester"
      completedSteps={["stage", "welcome", ...(trimester ? ["trimester"] : [])]}
      direction="forward"
      showBack
      onBack={() => router.push("/onboarding/welcome")}
    >
      <section className="flex flex-1 flex-col">
        <div className="mb-8">
          <h1 className="text-balance text-[25px] font-bold leading-[1.2] tracking-[-0.6px] text-[#101B4D] sm:text-[28px]">
            Which stage are you in?
          </h1>

          <p className="mt-2 text-[14px] leading-6 text-[#64748B]">
            This helps us give accurate cost estimates and a realistic savings plan.
          </p>
        </div>

        <div className="space-y-3">
          {TRIMESTERS.map((t) => (
            <ChoiceCard
              key={t.id}
              id={String(t.id)}
              emoji={t.emoji}
              label={t.label}
              description={t.range}
              checked={trimester === t.id}
              onSelect={handleSelect}
            />
          ))}
        </div>
      </section>
    </OnboardingShell>
  );
}