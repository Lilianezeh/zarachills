/**
 * Inline script run in <head> before first paint so the right theme class is on
 * <html> immediately (no light/dark flash). Stored value: "light" | "dark".
 * No saved value -> follow the OS preference.
 */
export const THEME_STORAGE_KEY = "theme";

export const themeInitScript = `(function(){try{var s=localStorage.getItem("${THEME_STORAGE_KEY}");var d=s?s==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;
