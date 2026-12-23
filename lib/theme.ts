export type Theme = "day" | "night";

export const THEME_STORAGE_KEY = "nw-theme";
export const INTRO_SEEN_KEY = "nw-seen";
const EVENT = "nw-theme-change";

/**
 * Inlined in <head>: applies theme before first paint (stored -> prefers-color-scheme -> day,
 * also when storage is blocked),
 * marks home perch state, and sets html.intro on first visit to '/' when motion is allowed.
 */
export const themeScript = `(()=>{const d=document.documentElement;d.classList.add("js");let s;try{s=localStorage.getItem("${THEME_STORAGE_KEY}")}catch(e){}d.dataset.theme=s==="day"||s==="night"?s:matchMedia("(prefers-color-scheme: dark)").matches?"night":"day";try{const p=location.pathname;if(p==="/"||p===""){d.dataset.perch="hero";const red=matchMedia("(prefers-reduced-motion: reduce)").matches;if(!red&&!sessionStorage.getItem("${INTRO_SEEN_KEY}")){d.classList.add("intro")}}}catch(e){}})()`;

export function getTheme(): Theme {
  if (typeof document === "undefined") return "day";
  return document.documentElement.dataset.theme === "night" ? "night" : "day";
}

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

export function toggleTheme() {
  setTheme(getTheme() === "night" ? "day" : "night");
}

export function subscribeTheme(callback: () => void) {
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
}
