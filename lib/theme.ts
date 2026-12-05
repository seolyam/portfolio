export type Theme = "day" | "night";

export const THEME_STORAGE_KEY = "nw-theme";
const EVENT = "nw-theme-change";

/**
 * Inlined in <head>: applies stored theme if present, else prefers-color-scheme,
 * else day, before first paint so there is no theme flash.
 */
export const themeScript = `(()=>{try{const s=localStorage.getItem("${THEME_STORAGE_KEY}");const t=s==="day"||s==="night"?s:matchMedia("(prefers-color-scheme: dark)").matches?"night":"day";document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme="day"}})()`;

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
