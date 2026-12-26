// src/components/ui/Switch.tsx
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface SwitchProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  required?: boolean;
}

const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  ({ className, checked, onCheckedChange, disabled, required, ...props }, ref) => {
    const handleClick = () => {
      if (disabled) return;
      onCheckedChange?.(!checked);
    };

    return (
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        aria-required={required}
        onClick={handleClick}
        ref={ref}
        className={cn(
          "peer inline-flex h-[24px] w-[44px] shrink-0 cursor-pointer items-center rounded-full p-[3px] border border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          checked ? "bg-ms-primary" : "bg-[#D5D0DC]",
          className,
        )}
        {...props}
      >
        <span
          className={cn(
            "block h-[18px] w-[18px] rounded-full bg-white shadow-sm ring-0 transition-transform",
            checked ? "translate-x-[21px]" : "translate-x-[3px]",
          )}
          aria-hidden="true"
        />
      </button>
    );
  },
);
Switch.displayName = "Switch";

export { Switch };
