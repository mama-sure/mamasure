// src/components/ui/Button.tsx
"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-full text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-ms-primary text-white shadow-ms-cta hover:bg-[#6914CB] hover:shadow-[0_14px_30px_-12px_rgba(123,25,230,.7)] active:scale-[.96]",
        destructive: "bg-ms-error text-white hover:bg-[#9b1414] active:scale-[.96]",
        outline:
          "border border-ms-border bg-white hover:bg-ms-lavender text-ms-navy active:scale-[.96]",
        ghost: "hover:bg-ms-lavender text-ms-navy active:scale-[.96]",
        secondary: "bg-ms-secondary text-ms-secondary-foreground hover:bg-ms-secondary/80",
        success: "bg-ms-ok text-white hover:bg/#0B3B2B active:scale-[.96]",
        danger: "bg-ms-error text-white hover:bg/#9b1414 active:scale-[.96]",
        link: "text-ms-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-full px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, isLoading, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }), disabled && "opacity-50 pointer-events-none")}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            <span className="ml-2">{children}</span>
          </>
        ) : (
          children
        )}
      </button>
    );
  },
);
Button.displayName = "Button";

export { buttonVariants, Button };
