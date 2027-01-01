"use client"

import type { LucideIcon } from "lucide-react"
import { AlertTriangle, Loader2 } from "lucide-react"

type StatePanelProps =
  | { variant: "loading"; title?: string }
  | { variant: "empty"; icon: LucideIcon; title: string; desc: string }
  | { variant: "error"; title?: string; desc?: string; onRetry?: () => void }

export function StatePanel(props: StatePanelProps) {
  return (
    <div
      role={props.variant === "error" ? "alert" : "status"}
      className="glass-card rounded-2xl flex flex-col items-center justify-center text-center gap-2 px-5 py-10"
    >
      {props.variant === "loading" && (
        <>
          <Loader2 className="animate-spin text-secondary" size={28} aria-hidden />
          <p className="text-white/70 font-prompt text-sm">{props.title ?? "กำลังโหลดข้อมูล..."}</p>
        </>
      )}
      {props.variant === "empty" && (
        <>
          <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
            <props.icon size={22} className="text-secondary" aria-hidden />
          </div>
          <p className="text-white font-kanit font-semibold text-sm">{props.title}</p>
          <p className="text-white/55 font-prompt text-xs leading-relaxed max-w-xs">{props.desc}</p>
        </>
      )}
      {props.variant === "error" && (
        <>
          <AlertTriangle size={26} className="text-red-400" aria-hidden />
          <p className="text-white font-kanit font-semibold text-sm">{props.title ?? "เกิดข้อผิดพลาด"}</p>
          <p className="text-white/55 font-prompt text-xs">{props.desc ?? "ไม่สามารถโหลดข้อมูลได้ กรุณาลองใหม่"}</p>
          {props.onRetry && (
            <button
              onClick={props.onRetry}
              className="mt-2 px-5 py-2 rounded-full bg-gradient-to-r from-secondary to-accent text-[#1a0b33] font-prompt font-semibold text-xs"
            >
              ลองใหม่
            </button>
          )}
        </>
      )}
    </div>
  )
}
