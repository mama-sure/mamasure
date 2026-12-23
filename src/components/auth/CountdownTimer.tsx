"use client";

import { useEffect, useRef, useState } from "react";

type CountdownTimerProps = {
  initialSeconds?: number;
  onExpire?: () => void;
  running?: boolean;
};

export function CountdownTimer({ initialSeconds = 300, onExpire, running = true }: CountdownTimerProps) {
  const [seconds, setSeconds] = useState(initialSeconds);
  const intervalRef = useRef<number | null>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (!running || seconds <= 0) return;
    if (!startedRef.current) {
      startedRef.current = true;
      setSeconds(initialSeconds);
    }

    intervalRef.current = window.setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          if (onExpire) onExpire();
          return 0;
        }
        return s - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      startedRef.current = false;
    };
  }, [running, initialSeconds, onExpire, seconds]);

  useEffect(() => {
    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, []);

  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const formatted = `${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;

  return (
    <span
      className="text-[13px] font-mono font-semibold text-[var(--muted)]"
      aria-live="polite"
    >
      {formatted}
    </span>
  );
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}
