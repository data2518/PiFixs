"use client"

import { useCallback, useEffect, useState } from "react"
import type { Bilingual } from "@/lib/learn-content"

const STORAGE_KEY = "pifix_good_pioneer_checklist"

export const CHECKLIST_ITEMS: { id: string; label: Bilingual }[] = [
  { id: "real-name", label: { th: "ใช้ชื่อจริงตามบัตรประจำตัว", en: "Use my real ID name" } },
  { id: "one-account", label: { th: "1 คน 1 บัญชี", en: "One person, one account" } },
  { id: "kyc", label: { th: "ทำ KYC แล้ว", en: "KYC completed" } },
  { id: "mainnet-2fa", label: { th: "Mainnet Checklist + 2FA", en: "Mainnet Checklist + 2FA" } },
  { id: "mine-daily", label: { th: "ขุดทุกวัน", en: "Mine every day" } },
]

export function useGoodPioneerChecklist() {
  const [checked, setChecked] = useState<string[]>([])

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      const parsed: unknown = raw ? JSON.parse(raw) : []
      if (Array.isArray(parsed)) {
        setChecked(parsed.filter((id): id is string => CHECKLIST_ITEMS.some((item) => item.id === id)))
      }
    } catch {
      setChecked([])
    }
  }, [])

  const toggle = useCallback((id: string) => {
    setChecked((current) => {
      const next = current.includes(id) ? current.filter((value) => value !== id) : [...current, id]
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // Storage can be unavailable (private mode); the checklist then lasts for the session only.
      }
      return next
    })
  }, [])

  return { checked, toggle }
}
