"use client"

import { useState } from "react"
import { StatePanel } from "@/components/kru/state-panel"
import { BarChart3 } from "lucide-react"

const TABS = ["วิชาการ", "งบประมาณ", "บุคลากร", "บริหารทั่วไป"] as const
type Tab = (typeof TABS)[number]

type Row = { label: string; value: number; color: string }

// Sample shape only: replace with open-data feed from the backend when available.
const SAMPLE: Record<Tab, { unit: string; rows: Row[] }> = {
  วิชาการ: {
    unit: "% ผ่านเกณฑ์",
    rows: [
      { label: "ภาษาไทย", value: 72, color: "#00C853" },
      { label: "คณิตศาสตร์", value: 58, color: "#FBBB11" },
      { label: "วิทยาศาสตร์", value: 64, color: "#FFD700" },
      { label: "ภาษาอังกฤษ", value: 49, color: "#6A0DAD" },
    ],
  },
  งบประมาณ: {
    unit: "% เบิกจ่าย",
    rows: [
      { label: "งบดำเนินงาน", value: 81, color: "#00C853" },
      { label: "งบลงทุน", value: 47, color: "#FBBB11" },
      { label: "เงินอุดหนุน", value: 66, color: "#FFD700" },
    ],
  },
  บุคลากร: {
    unit: "% อัตรากำลัง",
    rows: [
      { label: "ครูผู้สอน", value: 92, color: "#00C853" },
      { label: "ลูกจ้าง", value: 75, color: "#FBBB11" },
      { label: "บุคลากรสนับสนุน", value: 60, color: "#5C4378" },
    ],
  },
  บริหารทั่วไป: {
    unit: "% ดำเนินการแล้ว",
    rows: [
      { label: "พัสดุ", value: 70, color: "#FFD700" },
      { label: "อาคารสถานที่", value: 55, color: "#FBBB11" },
      { label: "ธุรการ", value: 88, color: "#00C853" },
    ],
  },
}

export function DashboardView() {
  const [tab, setTab] = useState<Tab>("วิชาการ")
  const data = SAMPLE[tab]

  return (
    <section aria-label="แดชบอร์ดผู้บริหาร" className="flex flex-col gap-3">
      <div role="tablist" className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-full text-xs font-prompt font-medium whitespace-nowrap border transition ${
              tab === t
                ? "bg-gradient-to-r from-secondary to-accent text-[#1a0b33] border-transparent"
                : "bg-white/5 text-white/70 border-white/10"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {data.rows.length === 0 ? (
        <StatePanel variant="empty" icon={BarChart3} title="ยังไม่มีข้อมูล" desc="ยังไม่มีชุดข้อมูลเปิดสำหรับหมวดนี้" />
      ) : (
        <div className="glass-card rounded-2xl p-4 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-white font-kanit font-semibold text-sm">{tab}</h2>
            <span className="text-[10px] font-prompt text-[#FBBB11] border border-[#FBBB11]/40 rounded-full px-2 py-0.5">
              ข้อมูลตัวอย่าง
            </span>
          </div>
          <ul className="flex flex-col gap-3">
            {data.rows.map((r) => (
              <li key={r.label}>
                <div className="flex justify-between text-xs font-prompt text-white/80 mb-1">
                  <span>{r.label}</span>
                  <span>
                    {r.value} {data.unit}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-white/10 overflow-hidden" role="img" aria-label={`${r.label} ${r.value} เปอร์เซ็นต์`}>
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${r.value}%`, backgroundColor: r.color, boxShadow: `0 0 10px ${r.color}` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
