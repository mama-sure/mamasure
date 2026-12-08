"use client";

import type {
  HealthCoverOption,
  ServiceOption,
  TimelineOption,
} from "@/features/onboarding/types/preparing";
import { OptionCard } from "./OptionCard";
import { StepFooter } from "./StepFooter";
import { HEALTH_COVER_OPTIONS, TIMELINE_OPTIONS } from "./options";

type Props = {
  selectedValue: HealthCoverOption | null;
  onSelect: (v: HealthCoverOption) => void;
  onContinue: () => void;
  timeline: TimelineOption | null;
  services: ServiceOption[];
  loading: boolean;
  error?: string;
};

export function HealthCoverSelection({ selectedValue, onSelect, onContinue, timeline, services, loading, error }: Props) {
  const stage = TIMELINE_OPTIONS.find((o) => o.value === timeline)?.title;

  return (
    <section>
      <h1 data-reveal className="text-2xl font-bold leading-tight tracking-tight text-black lg:text-[32px]">
        Do you have health cover?
      </h1>
      <p data-reveal className="mt-2 text-base text-neutral-700">
        It changes how much you&rsquo;ll need to set aside, so pick what&rsquo;s closest.
      </p>

      {stage && (
        <p data-reveal className="mt-4 inline-flex flex-wrap items-center gap-x-2 rounded-full bg-[#F5E9FA] px-4 py-2 text-sm text-[#6B0F80]">
          <span className="font-semibold">{stage}</span>
          <span aria-hidden="true">·</span>
          <span>{services.length === 0 ? "No services picked" : `${services.length} service${services.length > 1 ? "s" : ""}`}</span>
        </p>
      )}

      <fieldset className="mt-6 min-w-0 space-y-3">
        <legend className="sr-only">Health cover</legend>
        {HEALTH_COVER_OPTIONS.map((o) => (
          <OptionCard
            key={o.value}
            type="radio"
            name="health-cover"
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