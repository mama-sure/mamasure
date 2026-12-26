"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type ReactRenderable =
  | React.ReactElement
  | string
  | number
  | null
  | undefined;

interface FieldProps {
  id: string;
  label: ReactRenderable;
  error?: string;
  helper?: string;
  prefix?: ReactRenderable;
  suffix?: ReactRenderable;
  inputRef?: React.Ref<HTMLInputElement>;
  className?: string;
}

type FieldInputProps = FieldProps &
  Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "prefix" | "suffix"
  >;

export function Field({
  id,
  label,
  error,
  helper,
  prefix,
  suffix,
  inputRef,
  className,
  ...input
}: FieldInputProps) {
  return (
    <div className={cn("min-w-0", className)}>
      {label && (
        <label
          htmlFor={id}
          className="mb-2 block text-[13px] font-semibold text-ms-navy"
        >
          {label}
        </label>
      )}

      <div
        className={cn(
          "flex h-[52px] items-center gap-2.5 rounded-[14px] border-[1.5px] bg-white px-3.5 transition-[border-color,box-shadow] duration-200",
          error
            ? "border-ms-error shadow-[0_0_0_3px_rgba(186,26,26,.07)]"
            : "border-ms-border hover:border-[#CFC1E1] focus-within:border-ms-primary focus-within:shadow-[0_0_0_4px_rgba(123,25,230,.10)]",
        )}
      >
        {prefix}

        <input
          ref={inputRef}
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="h-full min-w-0 flex-1 bg-transparent text-[15px] font-medium text-ms-navy outline-none placeholder:font-normal placeholder:text-ms-muted"
          {...input}
        />

        {suffix}
      </div>

      {error && (
        <p
          id={`${id}-error`}
          aria-live="polite"
          className="mt-1.5 min-h-[17px] text-[11px] text-ms-error"
        >
          {error}
        </p>
      )}

      {!error && helper && (
        <p className="mt-1.5 min-h-[17px] text-[11px] text-ms-muted">
          {helper}
        </p>
      )}
    </div>
  );
}
