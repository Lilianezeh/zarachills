/**
 * Inline script run in <head> before first paint so the right theme class is on
 * <html> immediately (no light/dark flash). Stored value (same key as the old site):
 * "light" | "dark" | "system". Missing value = "system" (follow the OS preference).
 */
export const THEME_STORAGE_KEY = "zarachills_theme";

export const themeInitScript = `(function(){try{var s=localStorage.getItem("${THEME_STORAGE_KEY}")||"system";var d=s==="system"?window.matchMedia("(prefers-color-scheme: dark)").matches:s==="dark";var e=document.documentElement;e.classList.toggle("dark",d);e.style.colorScheme=d?"dark":"light";}catch(e){}})();`;
