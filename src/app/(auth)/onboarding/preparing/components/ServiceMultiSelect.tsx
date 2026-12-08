"use client";

import type { ServiceOption } from "@/features/onboarding/types/preparing";
import { OptionCard } from "./OptionCard";
import { StepFooter } from "./StepFooter";
import { SERVICE_OPTIONS } from "./options";

type Props = {
  selectedValues: ServiceOption[];
  onToggle: (v: ServiceOption) => void;
  onContinue: () => void;
  loading: boolean;
  error?: string;
};

export function ServiceMultiSelect({ selectedValues, onToggle, onContinue, loading, error }: Props) {
  const n = selectedValues.length;
  return (
    <section>
      <h1 data-reveal className="text-2xl font-bold leading-tight tracking-tight text-black lg:text-[32px]">
        What care do you want to plan for?
      </h1>
      <p data-reveal className="mt-2 text-base text-neutral-700">
        Select all that apply. This is optional and you can change it later.
      </p>

      <fieldset className="mt-6 grid min-w-0 gap-3 sm:grid-cols-2">
        <legend className="sr-only">Care services</legend>
        {SERVICE_OPTIONS.map((o) => (
          <OptionCard
            key={o.value}
            type="checkbox"
            name={`service-${o.value}`}
            checked={selectedValues.includes(o.value)}
            onChange={() => onToggle(o.value)}
            icon={o.icon}
            title={o.title}
            description={o.description}
            disabled={loading}
          />
        ))}
      </fieldset>

      <StepFooter
        label={n > 0 ? `Continue with ${n} selected` : "Skip for now"}
        onClick={onContinue}
        loading={loading}
        error={error}
      />
    </section>
  );
}