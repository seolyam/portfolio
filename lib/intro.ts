export type IntroTiming = {
  variant: "full" | "short";
  lidsAt: number;
  lidsDuration: number;
  vAt: number;
  vDuration: number;
  beakAt: number;
  beakDuration: number;
  pupilAt: number;
  pupilDuration: number;
  glowPeakAt: number;
  glowPeakDuration: number;
  glowSettleAt: number;
  glowSettleDuration: number;
  flyAt: number;
  flyDuration: number;
  pupilResetDuration: number;
  curtainDuration: number;
  themeAt: number;
  themeDuration: number;
  totalDuration: number;
};

export const SHORT_INTRO_MAX_WIDTH = 640;
export const SHORT_INTRO_MAX_CORES = 4;

export const FULL_INTRO_TIMING: IntroTiming = {
  variant: "full",
  lidsAt: 0.2,
  lidsDuration: 0.4,
  vAt: 0.7,
  vDuration: 0.35,
  beakAt: 0.9,
  beakDuration: 0.3,
  pupilAt: 0.9,
  pupilDuration: 0.2,
  glowPeakAt: 0.9,
  glowPeakDuration: 0.15,
  glowSettleAt: 1.05,
  glowSettleDuration: 0.2,
  flyAt: 1.3,
  flyDuration: 0.7,
  pupilResetDuration: 0.55,
  curtainDuration: 0.65,
  themeAt: 0.15,
  themeDuration: 0.45,
  totalDuration: 2.0,
};

export const SHORT_INTRO_TIMING: IntroTiming = {
  variant: "short",
  lidsAt: 0.1,
  lidsDuration: 0.3,
  vAt: 0.45,
  vDuration: 0.22,
  beakAt: 0.6,
  beakDuration: 0.18,
  pupilAt: 0.6,
  pupilDuration: 0.14,
  glowPeakAt: 0.6,
  glowPeakDuration: 0.1,
  glowSettleAt: 0.7,
  glowSettleDuration: 0.1,
  flyAt: 0.8,
  flyDuration: 0.5,
  pupilResetDuration: 0.4,
  curtainDuration: 0.45,
  themeAt: 0.1,
  themeDuration: 0.35,
  totalDuration: 1.3,
};

/**
 * Selects the short (~1.3 s) intro on narrow viewports (< 640 px) or low-core devices
 * (hardwareConcurrency <= 4), and keeps the 2.0 s version on desktop.
 */
export function selectIntroTiming(
  viewportWidth: number,
  hardwareConcurrency?: number,
): IntroTiming {
  const isNarrow = viewportWidth < SHORT_INTRO_MAX_WIDTH;
  const isLowCore =
    typeof hardwareConcurrency === "number" &&
    Number.isFinite(hardwareConcurrency) &&
    hardwareConcurrency > 0 &&
    hardwareConcurrency <= SHORT_INTRO_MAX_CORES;

  return isNarrow || isLowCore ? SHORT_INTRO_TIMING : FULL_INTRO_TIMING;
}
