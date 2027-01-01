"use client"

import { useEffect } from "react"

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[v0] Kru AI runtime error:", error)
  }, [error])

  return (
    <div role="alert" className="fixed inset-0 deep-purple-bg flex flex-col items-center justify-center px-6 text-center">
      <h1 className="text-2xl font-bold text-white font-kanit mb-2">เกิดข้อผิดพลาด</h1>
      <p className="text-sm text-white/70 font-prompt mb-1">ไม่สามารถแสดงหน้านี้ได้ กรุณาลองใหม่อีกครั้ง</p>
      <p className="text-xs text-white/40 font-prompt mb-6 break-all max-w-sm">{error.message}</p>
      <button
        onClick={reset}
        className="px-8 py-3 rounded-full text-[#1a0b33] font-prompt font-semibold bg-gradient-to-r from-secondary to-accent"
      >
        ลองใหม่
      </button>
    </div>
  )
}
