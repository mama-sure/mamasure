"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { saveJourneyStage } from "@/features/onboarding/services/preparing.api";

interface JourneySelectionProps {
  onComplete: () => void;
}

export function JourneySelection({ onComplete }: JourneySelectionProps) {
  const router = useRouter();
  const [selectedJourney, setSelectedJourney] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading || !selectedJourney) return;

    setLoading(true);
    setError("");

    try {
      await saveJourneyStage({ journey_stage: selectedJourney });

      await new Promise(resolve => setTimeout(resolve, 800));
      onComplete();
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save. Please try again.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            option: { value: "preparing", label: "Preparing for Pregnancy", description: "Planning ahead, tracking cycles, getting ready", icon: "calendar" },
            checked: selectedJourney === "preparing"
          },
          {
            option: { value: "pregnant", label: "I'm Pregnant", description: "Currently expecting and preparing for delivery", icon: "baby" },
            checked: selectedJourney === "pregnant"
          },
          {
            option: { value: "after_baby", label: "After Baby", description: "Already had baby, planning what's next", icon: "heart" },
            checked: selectedJourney === "after_baby"
          }
        ].map((item) => (
          <JourneyCard
            key={item.option.value}
            option={item.option}
            selected={selectedJourney === item.option.value}
            onSelect={() => setSelectedJourney(item.option.value)}
          />
        ))}
      </div>

      <div className="text-center mt-6">
        <p className="text-lg text-neutral-700">
          You can change this later in your profile settings.
        </p>
      </div>

      <button
        type="submit"
        disabled={loading || !selectedJourney}
        className="w-full h-14 lg:h-16 rounded-full bg-[#9333EA] text-white font-semibold text-base lg:text-lg transition disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#8F11AB] focus:outline-none focus:ring-4 focus:ring-[#A816C6]/25 flex items-center justify-center gap-2"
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
    </form>
  );
}

interface JourneyCardProps {
  option: {
    value: string;
    label: string;
    description: string;
    icon: string;
  };
  selected: boolean;
  onSelect: () => void;
}

function JourneyCard({ 
  option, 
  selected, 
  onSelect 
}: JourneyCardProps) {
  return (
    <label className="block cursor-pointer group">
      <input 
        type="radio" 
        name="journey" 
        value={option.value} 
        checked={selected} 
        onChange={onSelect}
        className="peer sr-only"
      />
      
<div className={`p-6 lg:p-8 rounded-2xl border-2 transition-all duration-200 ${
        selected
          ? "bg-[#FBF5FD] border-[#A816C6]"
          : "bg-white border-neutral-200 hover:border-[#A816C6]/50"
      }`}>
        <div className="flex items-center justify-center">
          <img 
            src={`/icons/${option.icon}.svg`} 
            className="w-6 lg:w-8 rounded-2xl"
          />
        </div>
        
        <div className="p-4">
          <h3 className="text-lg font-bold text-[#1B1F4B]">{option.label}</h3>
          <p className="text-sm text-neutral-600">{option.description}</p>
        </div>
        
        <div className="mt-2 flex justify-center">
          {selected && (
            <svg 
              className="w-5 lg:w-6 text-white" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2.5" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <path d="M20 6L9 17l-5-5" />
            </svg>
          )}
        </div>
      </div>
    </label>
  );
}