"use client"

import { ClipboardCheck } from "lucide-react"
import { StatePanel } from "@/components/kru/state-panel"

export function CbtView() {
  return (
    <section aria-label="ข้อสอบออนไลน์" className="flex flex-col gap-3">
      <StatePanel
        variant="empty"
        icon={ClipboardCheck}
        title="ยังไม่มีข้อสอบที่เปิดสอบ"
        desc="เมื่อครูสร้างชุดข้อสอบและเปิดห้องสอบ รายการจะแสดงที่นี่แบบเรียลไทม์"
      />
    </section>
  )
}
