"use client"

import { BookOpen, Search, Zap, BarChart3 } from "lucide-react"

const FEATURES = [
  {
    icon: BookOpen,
    title: "บูรณาการการเรียน",
    desc: "ระบบการเรียนรู้และเวิร์กช็อปเครือข่าย Pi",
  },
  {
    icon: Search,
    title: "ค้นหาด้วย AI RAG",
    desc: "ค้นหาข้อมูลเชิงลึกและเอกสารสมาคมอัจฉริยะ",
  },
  {
    icon: Zap,
    title: "ตอบคำถามได้จริง",
    desc: "ผู้ช่วย AI ตอบข้อสงสัยเกี่ยวกับ Pi Network แบบเรียลไทม์",
  },
  {
    icon: BarChart3,
    title: "มีงานวิจัย & GCV",
    desc: "คลังงานวิจัยและมาตรฐานราคากลางเศรษฐกิจดิจิทัล",
  },
] as const

export function FeatureGrid() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 px-4 sm:px-6 w-full max-w-md mx-auto">
      {FEATURES.map(({ icon: Icon, title, desc }) => (
        <div
          key={title}
          className="glass-card rounded-2xl p-3 sm:p-4 flex flex-col gap-2 hover:bg-white/10 transition-colors duration-300 active:scale-[0.98]"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-secondary to-accent flex items-center justify-center shadow-[0_0_14px_rgba(255,215,0,0.35)]">
            <Icon size={18} className="text-[#1a0b33]" strokeWidth={2.5} />
          </div>
          <h3 className="text-white font-kanit font-semibold text-xs sm:text-sm leading-snug">{title}</h3>
          <p className="text-white/60 font-prompt text-[10px] sm:text-xs leading-relaxed">{desc}</p>
        </div>
      ))}
    </div>
  )
}
