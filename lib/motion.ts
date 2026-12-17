/**
 * Inlined in <head>: marks the document as scripted so initial motion states only apply
 * when JavaScript is enabled.
 */
export const motionScript = `document.documentElement.classList.add("js")`;

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
