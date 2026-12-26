"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type KeyboardEvent,
} from "react";

type OtpInputProps = {
  value: string;
  onChange: (code: string) => void;
  disabled?: boolean;
  autoFocus?: boolean;
  error?: boolean;
  length?: number;
};

export function OtpInput({
  value,
  onChange,
  disabled = false,
  autoFocus = false,
  error = false,
  length = 6,
}: OtpInputProps) {
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const [focusedIndex, setFocusedIndex] = useState(autoFocus ? 0 : -1);

  useEffect(() => {
    const firstInput = inputs.current[0];

    if (autoFocus && firstInput) {
      firstInput.focus();
      setFocusedIndex(0);
    }
  }, [autoFocus]);

  const handleInput = (
    e: ChangeEvent<HTMLInputElement>,
    index: number,
  ) => {
    const target = e.target;
    const digit = target.value.replace(/\D/g, "").slice(0, 1);

    target.value = digit;

    let next = value;

    if (index < length) {
      next = next.slice(0, index) + digit + next.slice(index + 1);
    }

    onChange(next);

    if (digit && index < length - 1) {
      const nextInput = inputs.current[index + 1];

      if (nextInput) {
        nextInput.focus();
        setFocusedIndex(index + 1);
      }
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();

    const pasted = (e.clipboardData?.getData("text") ?? "")
      .replace(/\D/g, "")
      .slice(0, length);

    if (!pasted) return;

    onChange(pasted.padEnd(length, value.slice(pasted.length)));

    const nextInput = inputs.current[pasted.length];

    if (nextInput) {
      nextInput.focus();
      setFocusedIndex(pasted.length);
    }
  };

  const handleKeyDown = (
    e: KeyboardEvent<HTMLInputElement>,
    index: number,
  ) => {
    const target = e.currentTarget;

    if (e.key === "Backspace" && !target.value && index > 0) {
      const previousInput = inputs.current[index - 1];

      if (previousInput) {
        previousInput.focus();
        setFocusedIndex(index - 1);
      }
    }
  };

  const handleFocus = (index: number) => () => {
    setFocusedIndex(index);
  };

  const base =
    "w-10 h-11 rounded-[14px] border-[1.5px] text-center text-[20px] font-bold transition-[border-color,box-shadow] duration-200 text-ms-navy bg-white outline-none ";

  const border = error
    ? "border-ms-error"
    : "border-ms-border focus-within:border-ms-primary focus-within:shadow-[0_0_0_4px_rgba(123,25,230,.12)]";

  return (
    <div className="flex items-center gap-2">
      {Array.from({ length }).map((_, i) => {
        const digit = value[i] ?? "";
        const isFocused = focusedIndex === i;

        return (
          <input
            key={i}
            ref={(el: HTMLInputElement | null) => {
              inputs.current[i] = el;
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
            className={`${base}${border}${isFocused ? "ring-1 ring-ms-primary" : ""}`}
          />
        );
      })}
    </div>
  );
}