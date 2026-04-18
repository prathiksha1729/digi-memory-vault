import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format a countdown from now to a future timestamp.
 * Returns { days, hours, minutes, seconds, isPast }
 */
export function getCountdown(targetMs: number) {
  const diff = targetMs - Date.now();
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);
  return { days, hours, minutes, seconds, isPast: false };
}

/**
 * Generate a random future date between 1 day and 1 year from now (Surprise Mode).
 */
export function randomFutureDate(): Date {
  const minMs = 24 * 60 * 60 * 1000; // 1 day
  const maxMs = 365 * 24 * 60 * 60 * 1000; // 1 year
  const randomMs = Math.floor(Math.random() * (maxMs - minMs)) + minMs;
  return new Date(Date.now() + randomMs);
}

/** Format a date nicely */
export function formatDate(ms: number): string {
  return new Date(ms).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Emotion emoji map */
export const EMOTION_EMOJI: Record<string, string> = {
  Happy: "😊",
  Sad: "😢",
  Motivated: "💪",
  Nostalgic: "🌅",
  Hopeful: "🌟",
};

export const EMOTION_COLOR: Record<string, string> = {
  Happy: "#f59e0b",
  Sad: "#3b82f6",
  Motivated: "#10b981",
  Nostalgic: "#f97316",
  Hopeful: "#8b5cf6",
};
