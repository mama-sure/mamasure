"use client";

import type { JourneyOption } from "@/features/onboarding/types/journey";

interface JourneyCardProps {
  option: JourneyOption;
  selected: boolean;
  onSelect: () => void;
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function BabyIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 5c-2.5 0-4.5 2-4.5 4.5S11 14 12 14s4.5-2 4.5-4.5S14.5 5 12 5z" />
      <path d="M12 14v7" />
      <path d="M8 18h8" />
      <path d="M8 22h8" />
      <circle cx="12" cy="9" r="2" />
    </svg>
  );
}

function HeartIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

function getIcon(iconName: string) {
  switch (iconName) {
    case "calendar":
      return CalendarIcon;
    case "baby":
      return BabyIcon;
    case "heart":
      return HeartIcon;
    default:
      return CalendarIcon;
  }
}

export function JourneyCard({ option, selected, onSelect }: JourneyCardProps) {
  const Icon = getIcon(option.icon);

  return (
    <label
      className={`relative cursor-pointer group ${
        selected
          ? "ring-2 ring-[#A816C6] bg-[#FBF5FD]"
          : "bg-white hover:bg-[#FAF5FF]"
      } rounded-2xl border-2 transition-all duration-200 ${
        selected ? "border-[#A816C6]" : "border-neutral-200 hover:border-[#A816C6]/50"
      }`}
    >
      <input
        type="radio"
        name="journey"
        value={option.value}
        checked={selected}
        onChange={onSelect}
        className="peer sr-only"
      />

      <div className="p-6 lg:p-8 text-center">
        <div
          className={`mx-auto mb-4 size-14 lg:size-16 rounded-2xl flex items-center justify-center transition-all duration-200 ${
            selected
              ? "bg-[#A816C6] text-white shadow-[0_8px_24px_-8px_rgba(168,22,198,0.5)]"
              : "bg-[#F5E9FA] text-[#A816C6] group-hover:bg-[#A816C6] group-hover:text-white"
          }`}
        >
          <Icon className="size-7 lg:size-8" />
        </div>

        <h3 className="text-lg lg:text-xl font-bold text-[#1B1F4B] mb-2">{option.label}</h3>
        <p className="text-sm lg:text-base text-neutral-600 leading-relaxed max-w-xs mx-auto">
          {option.description}
        </p>

        <div
          className={`mt-4 mx-auto size-6 lg:size-7 rounded-full border-3 flex items-center justify-center transition-all duration-200 ${
            selected
              ? "border-[#A816C6] bg-[#A816C6]"
              : "border-neutral-300 group-hover:border-[#A816C6]/50"
          }`}
          aria-hidden="true"
        >
          {selected && (
            <svg
              className="size-3.5 lg:size-4 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 6L9 17l-5-5" />
            </svg>
          )}
        </div>
      </div>

      {selected && (
        <div className="absolute inset-0 rounded-2xl bg-[#A816C6]/5 pointer-events-none" aria-hidden="true" />
      )}
    </label>
  );
}