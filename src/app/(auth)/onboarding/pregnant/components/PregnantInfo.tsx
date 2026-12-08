"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CalendarIcon, ShieldIcon, SparklesIcon } from "./PregnantIcons";
import { saveTrimester } from "@/features/onboarding/pregnant/services/pregnant.api";

interface PregnantInfoProps {
  onContinue: () => void;
  loading?: boolean;
}

export function PregnantInfo({ onContinue, loading = false }: PregnantInfoProps) {
  const [saved, setSaved] = useState(false);

  const benefits = [
    {
      icon: CalendarIcon,
      title: "Plan for every stage",
      description: "Antenatal, delivery, hospital, and postnatal costs mapped to your timeline",
    },
    {
      icon: SparklesIcon,
      title: "Save on your terms",
      description: "Flexible contributions that fit your budget - daily, weekly, or monthly",
    },
    {
      icon: ShieldIcon,
      title: "Optional post-birth cover",
      description: "Add protection for unexpected complications after delivery",
    },
  ];

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;

    try {
      // Save initial journey stage
      await saveTrimester({ trimester: "first" }); // placeholder, will be updated in stage selection
      setSaved(true);
      setTimeout(() => onContinue(), 600);
    } catch (err) {
      // Error handled by parent
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6 sm:space-y-8">
      {/* Context Badge */}
      <div className="text-center sm:text-left">
        <span className="inline-flex items-center rounded-full bg-[#F3E8FF] px-3 py-1 text-sm font-medium text-[#9333EA]">
          I'm Pregnant
        </span>
      </div>

      {/* Hero Section */}
      <div className="space-y-3 sm:space-y-4 text-center sm:text-left">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#111827] leading-tight">
          You&apos;re already pregnant &mdash; congratulations!
        </h1>
        <p className="text-base sm:text-lg text-[#4B5563] max-w-2xl mx-auto sm:mx-0">
          MamaSure helps you prepare financially for maternity costs by building a savings plan 
          around your delivery date.
        </p>
      </div>

      {/* Benefits Grid - Responsive */}
      <div className="grid gap-4 sm:gap-5">
        {benefits.map((benefit, index) => (
          <article 
            key={index} 
            className="group flex items-start gap-4 p-5 rounded-2xl bg-white border border-neutral-200 hover:border-[#9333EA]/30 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F3E8FF] text-[#9333EA] group-hover:bg-[#9333EA] group-hover:text-white transition-colors">
              <benefit.icon className="size-6" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-[#111827] group-hover:text-[#9333EA] transition-colors">
                {benefit.title}
              </h3>
              <p className="text-sm text-[#4B5563] mt-1.5 leading-relaxed">{benefit.description}</p>
            </div>
          </article>
        ))}
      </div>

      {/* Next Step Hint */}
      <div className="rounded-xl bg-emerald-50 p-4 sm:p-5 border border-emerald-100 text-center sm:text-left">
        <p className="text-sm text-emerald-800">
          <strong>Next:</strong> We&apos;ll ask about your pregnancy stage to give accurate cost estimates.
        </p>
      </div>

      {/* Continue Button - Full width on mobile, centered on desktop */}
      <div className="pt-2 sm:pt-4">
        <button
          type="submit"
          disabled={loading}
          className="w-full sm:w-auto mx-auto sm:mx-0 h-14 lg:h-16 rounded-full bg-[#9333EA] text-white font-semibold text-base lg:text-lg px-8 sm:px-10 transition disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#7E2DCC] focus:outline-none focus:ring-4 focus:ring-[#9333EA]/25 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <span aria-hidden="true" className="size-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              Saving...
            </>
          ) : (
            "Continue"
          )}
        </button>
      </div>
    </form>
  );
}