"use client"

import { Bot, BarChart3, ClipboardCheck, HeartHandshake } from "lucide-react"

export const KRU_TABS = [
  { id: "agent", label: "AI Agent", icon: Bot },
  { id: "dashboard", label: "แดชบอร์ด", icon: BarChart3 },
  { id: "cbt", label: "ข้อสอบ", icon: ClipboardCheck },
  { id: "care", label: "ดูแลนักเรียน", icon: HeartHandshake },
] as const

export type KruTabId = (typeof KRU_TABS)[number]["id"]

export function BottomNav({ active, onChange }: { active: KruTabId; onChange: (id: KruTabId) => void }) {
  return (
    <nav
      aria-label="เมนูหลัก"
      className="fixed bottom-0 inset-x-0 z-30 glass-card border-t border-white/10 rounded-t-3xl pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="flex max-w-md mx-auto">
        {KRU_TABS.map(({ id, label, icon: Icon }) => {
          const isActive = active === id
          return (
            <li key={id} className="flex-1">
              <button
                onClick={() => onChange(id)}
                aria-current={isActive ? "page" : undefined}
                className="w-full flex flex-col items-center gap-1 py-2.5"
              >
                <span
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center transition ${
                    isActive
                      ? "bg-gradient-to-br from-secondary to-accent shadow-[0_0_16px_rgba(255,215,0,0.5)]"
                      : "bg-white/5"
                  }`}
                >
                  <Icon size={20} className={isActive ? "text-[#1a0b33]" : "text-white/60"} aria-hidden />
                </span>
                <span className={`text-[11px] font-prompt ${isActive ? "text-secondary" : "text-white/55"}`}>{label}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
