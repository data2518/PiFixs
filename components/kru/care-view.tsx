"use client"

import { HeartHandshake, ShieldCheck } from "lucide-react"
import { StatePanel } from "@/components/kru/state-panel"

export function CareView() {
  return (
    <section aria-label="ดูแลช่วยเหลือนักเรียน" className="flex flex-col gap-3">
      <StatePanel
        variant="empty"
        icon={HeartHandshake}
        title="ยังไม่มีการแจ้งเตือน"
        desc="ระบบจะแจ้งเตือนนักเรียนที่มีความเสี่ยงหลุดจากระบบ โดยแสดงเป็นรหัสนิรนามเท่านั้น"
      />
      <div className="glass-card rounded-2xl p-4 flex gap-3">
        <ShieldCheck size={20} className="text-[#00C853] shrink-0 mt-0.5" aria-hidden />
        <p className="text-white/70 font-prompt text-xs leading-relaxed">
          PDPA: เก็บเฉพาะรหัสนิรนาม ระดับชั้น และตัวชี้วัดความเสี่ยง ไม่เก็บชื่อ เลขบัตร หรือที่อยู่ในแอปนี้
          การเข้าถึงรายชื่อจริงต้องผ่านระบบของโรงเรียนและได้รับสิทธิ์ตามบทบาท
        </p>
      </div>
    </section>
  )
}
