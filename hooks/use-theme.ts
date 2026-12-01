"use client"

import { useCallback, useEffect, useState } from "react"
import { applyTheme, getStoredTheme, storeTheme, type ThemeMode } from "@/lib/theme"

export function useTheme() {
  // The inline script in layout.tsx already applies the saved theme before
  // paint, so this just mirrors it into React state for the toggle UI.
  const [theme, setThemeState] = useState<ThemeMode>("system")

  useEffect(() => {
    setThemeState(getStoredTheme())
  }, [])

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode)
    storeTheme(mode)
    applyTheme(mode)
  }, [])

  return { theme, setTheme }
}
