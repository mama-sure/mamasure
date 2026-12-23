
"use client";

import { useRouter } from "next/navigation";

import { OnboardingShell } from "@/components/feature/onboarding/OnboardingShell";
import { useOnboardingDraft } from "@/store/onboarding";
import { DISCLAIMERS } from "@/content/disclaimers";

export default function WelcomePage() {
  const router = useRouter();

  // Keep the onboarding store available for this step's shared state.
  useOnboardingDraft();

  return (
    <OnboardingShell
      currentStep="welcome"
      completedSteps={["stage"]}
      direction="forward"
      showBack
      onBack={() => router.push("/onboarding/stage")}
    >
      <section className="flex flex-1 flex-col">
        <div className="mb-6 flex items-center justify-center">
          <div className="relative flex h-40 w-40 items-center justify-center rounded-full border border-[#E92B86]/20 bg-[#FFF0F7]">
            <span className="text-4xl" aria-hidden="true">
              🤰
            </span>
          </div>
        </div>

        <div className="mb-8 text-center">
          <h1 className="text-balance text-[25px] font-bold leading-[1.2] tracking-[-0.6px] text-[#101B4D] sm:text-[28px]">
            Congratulations on your pregnancy
          </h1>

          <p className="mt-2 text-[14px] leading-6 text-[#64748B]">
            Mama Sure helps you prepare financially for maternity costs by
            building a savings plan around your delivery date.
          </p>
        </div>

        <div className="mb-8 space-y-3">
          <div className="flex items-start gap-3">
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFF0F7] text-[14px] text-[#E92B86]"
              aria-hidden="true"
            >
              ✓
            </span>

            <p className="text-[14px] leading-6 text-[#334155]">
              Plan for antenatal, delivery, hospital and postnatal costs.
            </p>
          </div>

          <div className="flex items-start gap-3">
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFF0F7] text-[14px] text-[#E92B86]"
              aria-hidden="true"
            >
              ✓
            </span>

            <p className="text-[14px] leading-6 text-[#334155]">
              Save money on your terms.
            </p>
          </div>

          <div className="flex items-start gap-3">
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFF0F7] text-[14px] text-[#E92B86]"
              aria-hidden="true"
            >
              ✓
            </span>

            <p className="text-[14px] leading-6 text-[#334155]">
              Optional protection for post-birth complications (if available).
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-[#E9E3F1] bg-[#FFF0F7] px-4 py-3.5">
          <p className="text-[12px] leading-5 text-[#A61B55]">
            {DISCLAIMERS.cover}
          </p>
        </div>
      </section>
    </OnboardingShell>
  );
}