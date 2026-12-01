"use client"

import type { AppLanguage, Language } from "@/lib/i18n"
import { LanguageMenu } from "@/components/pifix/language-menu"

interface LanguagePillProps {
  language?: Language
  onSelectLanguage: (language: AppLanguage) => void
}

// Kept as a thin wrapper so existing headers get the globe dropdown.
export function LanguagePill({ onSelectLanguage }: LanguagePillProps) {
  return <LanguageMenu onSelect={onSelectLanguage} compact />
}
