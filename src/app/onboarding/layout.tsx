
"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useOnboardingDraft } from "@/store/onboarding";

const STEP_ORDER = [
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

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const { getFirstIncompleteStep } = useOnboardingDraft();

  useEffect(() => {
    const current = pathname.split("/").filter(Boolean).pop();

    if (!current) {
      return;
    }

    const currentIndex = STEP_ORDER.indexOf(current);

    if (currentIndex === -1) {
      return;
    }

    const firstIncomplete = getFirstIncompleteStep();
    const requiredIndex = STEP_ORDER.indexOf(firstIncomplete);

    if (requiredIndex === -1) {
      return;
    }

    // Allow users to revisit earlier steps, but never
    // allow them to skip a required step.
    if (currentIndex > requiredIndex) {
      router.replace(`/onboarding/${firstIncomplete}`);
    }
  }, [pathname, router, getFirstIncompleteStep]);

  return <>{children}</>;
}