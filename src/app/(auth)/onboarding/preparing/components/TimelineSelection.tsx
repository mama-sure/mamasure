"use client";

import type { TimelineOption } from "@/features/onboarding/types/preparing";
import { OptionCard } from "./OptionCard";
import { StepFooter } from "./StepFooter";
import { TIMELINE_OPTIONS } from "./options";

type Props = {
  selectedValue: TimelineOption | null;
  onSelect: (v: TimelineOption) => void;
  onContinue: () => void;
  loading: boolean;
  error?: string;
};

export function TimelineSelection({ selectedValue, onSelect, onContinue, loading, error }: Props) {
  return (
    <section>
      <h1 data-reveal className="text-2xl font-bold leading-tight tracking-tight text-black lg:text-[32px]">
        When would you like to start trying for a baby?
      </h1>
      <p data-reveal className="mt-2 text-base text-neutral-700">
        This helps us tailor your plan to your timeline.
      </p>

      <fieldset className="mt-6 min-w-0 space-y-3.5">
        <legend className="sr-only">Start timeline</legend>
        {TIMELINE_OPTIONS.map((o) => (
          <OptionCard
            key={o.value}
            type="radio"
            name="timeline"
            checked={selectedValue === o.value}
            onChange={() => onSelect(o.value)}
            icon={o.icon}
            title={o.title}
            description={o.description}
            disabled={loading}
          />
        ))}
      </fieldset>

      <StepFooter label="Continue" onClick={onContinue} disabled={!selectedValue} loading={loading} error={error} />
    </section>
  );
}