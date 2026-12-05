import { clamp } from "./perch";

export const BLINK_MIN_MS = 9000;
export const BLINK_MAX_MS = 14000;
export const BLINK_CLOSE_S = 0.09;
export const BLINK_OPEN_S = 0.16;
export const LID_CLOSED_Y = 34;

/** Next idle blink interval in milliseconds, bounded to [9000, 14000]. */
export function nextBlinkDelay(random: () => number = Math.random): number {
  return BLINK_MIN_MS + clamp(random(), 0, 1) * (BLINK_MAX_MS - BLINK_MIN_MS);
}
