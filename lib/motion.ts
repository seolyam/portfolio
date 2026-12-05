/**
 * Inlined in <head>: marks the document as scripted, so the opening board can cover the
 * first paint and content about to make an entrance can wait for it. Without JS neither
 * applies; if the bundle never arrives, CSS releases both after a short fallback.
 */
export const motionScript = `document.documentElement.classList.add("js")`;

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export type Tile = {
  row: number;
  col: number;
  /** Coloured like a board seen from white: the top-left square is light. */
  dark: boolean;
  /** King moves from the origin square: rings that a wave can spread through. */
  distance: number;
};

/** A checkerboard of cols × rows tiles in reading order. */
export function checker(cols: number, rows: number, origin = { row: 0, col: 0 }): Tile[] {
  return Array.from({ length: cols * rows }, (_, i) => {
    const row = Math.floor(i / cols);
    const col = i % cols;
    return {
      row,
      col,
      dark: (row + col) % 2 === 1,
      distance: Math.max(Math.abs(row - origin.row), Math.abs(col - origin.col)),
    };
  });
}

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
