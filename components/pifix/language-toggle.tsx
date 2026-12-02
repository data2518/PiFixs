"use client"

import type { AppLanguage, Language } from "@/lib/i18n"
import { LanguageMenu } from "@/components/pifix/language-menu"

interface LanguageToggleProps {
  language?: Language
  onSelect: (language: AppLanguage) => void
  size?: "compact" | "default"
  ariaLabel?: string
}

// Kept as a thin wrapper so existing headers get the globe dropdown.
export function LanguageToggle({ onSelect, size }: LanguageToggleProps) {
  return <LanguageMenu onSelect={onSelect} compact={size === "compact"} />
}
