"use client";

import { useState, FormEvent } from "react";
import { JOURNEY_OPTIONS, type JourneyOption, type JourneyStage } from "@/features/onboarding/types/journey";
import { JourneyCard } from "./JourneyCard";
import { saveJourneyStage } from "@/features/onboarding/services/journey.api";
import { useRouter } from "next/navigation";

interface JourneySelectionProps {
  onComplete?: () => void;
}

export function JourneySelection({ onComplete }: JourneySelectionProps) {
  const router = useRouter();
  const [selectedJourney, setSelectedJourney] = useState<JourneyStage | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedJourney || loading) return;

    setLoading(true);
    setError("");

    try {
      await saveJourneyStage({ journey_stage: selectedJourney });
      onComplete?.();
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save. Please try again.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4 lg:space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
        {JOURNEY_OPTIONS.map((option) => (
          <JourneyCard
            key={option.value}
            option={option}
            selected={selectedJourney === option.value}
            onSelect={() => {
              setSelectedJourney(option.value);
              setError("");
            }}
          />
        ))}
      </div>

      {error && (
        <p role="alert" className="text-center text-sm text-red-600 px-4">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={!selectedJourney || loading}
        className="w-full h-14 lg:h-16 rounded-full bg-[#A816C6] text-white font-semibold text-base lg:text-lg transition disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#8F11AB] focus:outline-none focus:ring-4 focus:ring-[#A816C6]/25 flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <span aria-hidden="true" className="size-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            Saving...
          </>
        ) : (
          "Continue to Dashboard"
        )}
      </button>

      <p className="text-center text-xs text-neutral-500">
        You can change this later in your profile settings.
      </p>
    </form>
  );
}