/**
 * Inlined in <head>: marks the document as scripted so initial motion states only apply
 * when JavaScript is enabled.
 */
export const motionScript = `document.documentElement.classList.add("js")`;

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** How a metric's value is written, so a count-up can print every frame in the same style. */
export type Figure = {
  to: number;
  decimals: number;
  /** Thousands separated by commas, as in "1,000+". */
  grouped: boolean;
  prefix: string;
  suffix: string;
};

/** Splits "17.5M+" into a number to count to and the text around it; null if there is none. */
export function parseFigure(value: string): Figure | null {
  const match = /^(\D*?)(\d[\d,]*(?:\.\d+)?)(.*)$/.exec(value.trim());
  if (!match) return null;
  const [, prefix, digits, suffix] = match;
  return {
    to: Number(digits.replaceAll(",", "")),
    decimals: digits.split(".")[1]?.length ?? 0,
    grouped: digits.includes(","),
    prefix,
    suffix,
  };
}

export function formatFigure(n: number, figure: Figure): string {
  const number = n.toLocaleString("en-US", {
    minimumFractionDigits: figure.decimals,
    maximumFractionDigits: figure.decimals,
    useGrouping: figure.grouped,
  });
  return figure.prefix + number + figure.suffix;
}
