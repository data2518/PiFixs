import { Pickaxe, ClipboardCheck, Building2, Globe2 } from "lucide-react"
import type { Language } from "./i18n"

export interface QuickAction {
  id: string
  icon: typeof Pickaxe
  label: Record<Language, string>
  query: Record<Language, string>
}

// Shared "main action" definitions used by both the Dashboard and Chat screens.
export const QUICK_ACTIONS: QuickAction[] = [
  {
    id: "mine",
    icon: Pickaxe,
    label: { th: "Mine Pi", en: "Mine Pi", vi: "Đào Pi" },
    query: {
      th: "วิธี Mine Pi Network ทำอย่างไร",
      en: "How do I mine Pi Network?",
      vi: "Cách đào Pi Network như thế nào?",
    },
  },
  {
    id: "kyc",
    icon: ClipboardCheck,
    label: { th: "KYC", en: "KYC", vi: "KYC" },
    query: {
      th: "ขั้นตอนการทำ KYC เป็นอย่างไร",
      en: "What are the steps for KYC?",
      vi: "Các bước thực hiện KYC là gì?",
    },
  },
  {
    id: "kyb",
    icon: Building2,
    label: { th: "KYB", en: "KYB", vi: "KYB" },
    query: {
      th: "ขั้นตอนการทำ KYB เป็นอย่างไร",
      en: "What are the steps for KYB?",
      vi: "Các bước thực hiện KYB là gì?",
    },
  },
  {
    id: "eco",
    icon: Globe2,
    label: { th: "Ecosystem", en: "Ecosystem", vi: "Hệ sinh thái" },
    query: {
      th: "Pi Network Ecosystem คืออะไร",
      en: "What is the Pi Network Ecosystem?",
      vi: "Hệ sinh thái Pi Network là gì?",
    },
  },
]
