// Lightweight theme controller: "light" | "dark" | "system".
// "system" means we defer to the OS/browser's prefers-color-scheme (handled
// purely in CSS). "light"/"dark" force an override via a data-theme attribute.

export type ThemeMode = "light" | "dark" | "system"

const THEME_KEY = "pifix_theme"

export function getStoredTheme(): ThemeMode {
  if (typeof window === "undefined") return "system"
  const stored = window.localStorage.getItem(THEME_KEY)
  return stored === "light" || stored === "dark" ? stored : "system"
}

export function applyTheme(mode: ThemeMode) {
  if (typeof document === "undefined") return
  const root = document.documentElement
  if (mode === "system") {
    root.removeAttribute("data-theme")
  } else {
    root.setAttribute("data-theme", mode)
  }
}

export function storeTheme(mode: ThemeMode) {
  if (typeof window === "undefined") return
  if (mode === "system") {
    window.localStorage.removeItem(THEME_KEY)
  } else {
    window.localStorage.setItem(THEME_KEY, mode)
  }
}
