"use client";

import { useEffect, useRef, useState, type ChangeEvent, type ClipboardEvent, type KeyboardEvent } from "react";

const focusRing =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--purple)]";

type OtpInputProps = {
  value: string;
  onChange: (code: string) => void;
  disabled?: boolean;
  autoFocus?: boolean;
  error?: boolean;
};

export function OtpInput({
  value,
  onChange,
  disabled = false,
  autoFocus = false,
  error = false,
}: OtpInputProps) {
  const inputs = useRef<HTMLInputElement[]>([]);
  const [focusedIndex, setFocusedIndex] = useState(autoFocus ? 0 : -1);

  useEffect(() => {
    if (autoFocus && inputs.current[0]) {
      inputs.current[0].focus();
      setFocusedIndex(0);
    }
  }, [autoFocus]);

  const handleInput = (e: ChangeEvent<HTMLInputElement>, index: number) => {
    const target = e.target as HTMLInputElement;
    const { value: raw } = target;
    const digit = raw.replace(/\D/g, "").slice(0, 1);
    target.value = digit;

    let next = value;
    if (index < 6) {
      next = next.slice(0, index) + digit + next.slice(index + 1);
    }
    onChange(next);

    if (digit && index < 5 && inputs.current[index + 1]) {
      inputs.current[index + 1]?.focus();
      setFocusedIndex(index + 1);
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = (e.clipboardData?.getData("text") ?? "").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    onChange(pasted.padEnd(6, value.slice(pasted.length)));
    if (inputs.current[pasted.length]) {
      inputs.current[pasted.length]?.focus();
      setFocusedIndex(pasted.length);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>, index: number) => {
    const target = e.target as HTMLInputElement;
    if (e.key === "Backspace" && !target.value && index > 0 && inputs.current[index - 1]) {
      inputs.current[index - 1]?.focus();
      setFocusedIndex(index - 1);
    }
  };

  const handleFocus = (index: number) => () => setFocusedIndex(index);

  const base =
    "w-10 h-11 rounded-[14px] border-[1.5px] text-center text-[20px] font-bold transition-[border-color,box-shadow] duration-200 text-[var(--navy)] bg-white " +
    focusRing +
    " ";
  const border = error
    ? "border-[var(--err)]"
    : "border-[var(--line)] focus-within:border-[var(--purple)] focus-within:shadow-[0_0_0_4px_rgba(123,25,230,.12)]";

  return (
    <div className="flex items-center gap-2">
      {Array.from({ length: 6 }).map((_, i) => {
        const digit = value[i] ?? "";
        const isFocused = focusedIndex === i;
        return (
          <input
            key={i}
            ref={(el: HTMLInputElement | null) => {
              inputs.current[i] = el!;
            }}
            type="text"
            maxLength={1}
            value={digit}
            onChange={(e) => handleInput(e, i)}
            onPaste={handlePaste}
            onKeyDown={(e) => handleKeyDown(e, i)}
            onFocus={handleFocus(i)}
            disabled={disabled}
            autoComplete="one-time-code"
            inputMode="numeric"
            className={`${base}${border}${isFocused ? "ring-1 ring-[var(--purple)]" : ""}`}
          />
        );
      })}
    </div>
  );
}
