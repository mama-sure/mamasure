
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface ChoiceCardProps {
  id: string;
  emoji?: string;
  label: string;
  description?: string;
  checked: boolean;
  onSelect: (id: string) => void;
  multi?: boolean;
  className?: string;
}

export function ChoiceCard({
  id,
  emoji,
  label,
  description,
  checked,
  onSelect,
  multi = false,
  className,
}: ChoiceCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(id)}
      aria-pressed={checked}
      aria-label={`${label}${description ? `. ${description}` : ""}`}
      className={cn(
        "group flex w-full items-center gap-3 rounded-2xl border bg-white p-4 text-left",
        "min-w-0 transition-[border-color,background-color,box-shadow,transform]",
        "duration-200 ease-out",
        "hover:border-[#B98AD8] hover:bg-[#FDFBFF]",
        "active:scale-[0.99]",
        "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#7B19E6]/15",
        "focus-visible:border-[#7B19E6]",
        "motion-reduce:transform-none motion-reduce:transition-none",
        checked
          ? "border-[#7B19E6] bg-[#F6EEFF] shadow-[0_8px_24px_-16px_rgba(123,25,230,.55)]"
          : "border-[#E5E0EB] shadow-[0_2px_10px_-8px_rgba(16,27,77,.2)]",
        className,
      )}
    >
      {/* Emoji */}
      {emoji && (
        <span
          aria-hidden="true"
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-[25px]",
            "transition-colors motion-reduce:transition-none",
            checked ? "bg-white" : "bg-[#F8F5FC]",
          )}
        >
          {emoji}
        </span>
      )}

      {/* Text */}
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            "block text-sm font-bold leading-5 sm:text-[15px]",
            checked ? "text-[#7B19E6]" : "text-[#101B4D]",
          )}
        >
          {label}
        </span>

        {description && (
          <span className="mt-1 block text-xs leading-5 text-[#64748B] sm:text-[13px]">
            {description}
          </span>
        )}
      </span>

      {/* Always render the selection indicator to keep the DOM stable. */}
      <span
        aria-hidden="true"
        className={cn(
          "flex h-6 w-6 shrink-0 items-center justify-center border-2 transition-colors",
          "motion-reduce:transition-none",
          multi ? "rounded-md" : "rounded-full",
          checked
            ? "border-[#7B19E6] bg-[#7B19E6]"
            : "border-[#CBD5E1] bg-white group-hover:border-[#B98AD8]",
        )}
      >
        {multi ? (
          <span
            className={cn(
              "text-[12px] font-bold text-white",
              checked ? "opacity-100" : "opacity-0",
            )}
          >
            ✓
          </span>
        ) : (
          <span
            className={cn(
              "h-2.5 w-2.5 rounded-full bg-white transition-opacity",
              "motion-reduce:transition-none",
              checked ? "opacity-100" : "opacity-0",
            )}
          />
        )}
      </span>
    </button>
  );
}