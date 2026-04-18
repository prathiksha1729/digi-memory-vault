import { useEffect, useState } from "react";
import { getCountdown } from "../lib/utils";

interface CountdownTimerProps {
  targetMs: number;
  onExpire?: () => void;
}

/**
 * Real-time countdown timer that updates every second.
 * Shows days, hours, minutes, seconds remaining.
 */
export function CountdownTimer({ targetMs, onExpire }: CountdownTimerProps) {
  const [countdown, setCountdown] = useState(() => getCountdown(targetMs));

  useEffect(() => {
    if (countdown.isPast) {
      onExpire?.();
      return;
    }

    const interval = setInterval(() => {
      const next = getCountdown(targetMs);
      setCountdown(next);
      if (next.isPast) {
        clearInterval(interval);
        onExpire?.();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [targetMs, onExpire, countdown.isPast]);

  if (countdown.isPast) {
    return (
      <span className="text-emerald-400 font-semibold text-sm flex items-center gap-1">
        🔓 Unlocked
      </span>
    );
  }

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div className="flex items-center gap-1 text-xs font-mono">
      {countdown.days > 0 && (
        <span className="bg-violet-800/60 text-violet-200 px-1.5 py-0.5 rounded">
          {countdown.days}d
        </span>
      )}
      <span className="bg-violet-800/60 text-violet-200 px-1.5 py-0.5 rounded">
        {pad(countdown.hours)}h
      </span>
      <span className="bg-violet-800/60 text-violet-200 px-1.5 py-0.5 rounded">
        {pad(countdown.minutes)}m
      </span>
      <span className="bg-violet-800/60 text-violet-200 px-1.5 py-0.5 rounded">
        {pad(countdown.seconds)}s
      </span>
    </div>
  );
}
