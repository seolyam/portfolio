"use client";

import { useSyncExternalStore } from "react";
import { getTheme, subscribeTheme, toggleTheme } from "@/lib/theme";

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeTheme, getTheme, () => "day");

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === "night" ? "Switch to day theme" : "Switch to night theme"}
      aria-pressed={theme === "night"}
      className="nw-wipe grid size-11 shrink-0 cursor-pointer place-items-center border-0 bg-transparent p-0 text-ink"
    >
      <svg
        viewBox="0 0 20 20"
        aria-hidden="true"
        className="size-[18px] transition-transform duration-[var(--d-slow)] ease-inout-watch night:rotate-180"
      >
        <circle
          cx="10"
          cy="10"
          r="8.25"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path d="M10 1.75a8.25 8.25 0 0 1 0 16.5z" fill="currentColor" />
      </svg>
    </button>
  );
}
