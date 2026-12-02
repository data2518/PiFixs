"use client"

import { useState } from "react"
import { Check, ChevronDown, ChevronUp, Copy } from "lucide-react"
import type { Language } from "@/lib/i18n"
import type { EvidenceReport, StatementKind } from "@/lib/chat/evidence"
import { MarkdownText } from "@/components/pifix/markdown-text"

const COLLAPSE_THRESHOLD = 1200

const LABELS: Record<
  Language,
  {
    copy: string
    copied: string
    expand: string
    collapse: string
    evidence: string
    kinds: Record<StatementKind, string>
    numberWarn: string
    forecastWarn: string
    linkWarn: string
    basis: string
  }
> = {
  th: {
    copy: "คัดลอก",
    copied: "คัดลอกแล้ว",
    expand: "ขยาย",
    collapse: "ย่อ",
    evidence: "ตรวจสอบหลักฐาน",
    kinds: { fact: "ข้อเท็จจริง", opinion: "ความเห็น", unverified: "ยังไม่ยืนยัน", debunked: "ข้อมูลเท็จ" },
    numberWarn: "ตัวเลขนี้ยังไม่มีแหล่งอ้างอิงทางการที่ตรวจสอบแล้ว",
    forecastWarn: "ประโยคคาดการณ์ราคาถูกนำออก",
    linkWarn: "ลิงก์ที่ไม่ใช่ทางการถูกปิดการคลิก",
    basis: "ป้าย \"ข้อเท็จจริง\" หมายถึงคำตอบมีแหล่งอ้างอิงทางการแนบมา ไม่ใช่การพิสูจน์ทีละประโยค",
  },
  en: {
    copy: "Copy",
    copied: "Copied",
    expand: "Expand",
    collapse: "Collapse",
    evidence: "Evidence check",
    kinds: { fact: "Fact", opinion: "Opinion", unverified: "Unverified", debunked: "Debunked" },
    numberWarn: "These numbers have no verified official source",
    forecastWarn: "A price forecast sentence was removed",
    linkWarn: "Non-official links were disabled",
    basis: "\"Fact\" means an official source is attached to the answer, not a per-sentence proof.",
  },
  vi: {
    copy: "Sao chép",
    copied: "Đã sao chép",
    expand: "Mở rộng",
    collapse: "Thu gọn",
    evidence: "Kiểm tra bằng chứng",
    kinds: { fact: "Sự thật", opinion: "Ý kiến", unverified: "Chưa xác minh", debunked: "Sai sự thật" },
    numberWarn: "Các con số này chưa có nguồn chính thức đã xác minh",
    forecastWarn: "Một câu dự đoán giá đã bị loại bỏ",
    linkWarn: "Liên kết không chính thức đã bị vô hiệu hóa",
    basis: "\"Sự thật\" nghĩa là có nguồn chính thức đính kèm, không phải chứng minh từng câu.",
  },
}

const KIND_STYLE: Record<StatementKind, string> = {
  fact: "bg-[var(--pifix-primary-surface)] text-[var(--pifix-success)]",
  opinion: "bg-[var(--pifix-primary-surface)] text-[var(--pifix-primary)]",
  unverified: "bg-[var(--pifix-primary-surface)] text-[var(--pifix-ink-faint)]",
  debunked: "bg-[var(--pifix-error-surface)] text-[var(--pifix-error-ink)]",
}

export function CollapsibleText({ text, language }: { text: string; language: Language }) {
  const labels = LABELS[language]
  const isLong = text.length > COLLAPSE_THRESHOLD
  const [collapsed, setCollapsed] = useState(true)
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div>
      <div className={isLong && collapsed ? "max-h-40 overflow-hidden" : ""} aria-live="off">
        <MarkdownText text={text} />
      </div>
      <div className="mt-2 flex items-center gap-3 text-[11px] font-prompt text-[var(--pifix-ink-faint)]">
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? labels.copied : labels.copy}
          title={copied ? labels.copied : labels.copy}
          className="flex h-7 w-7 items-center justify-center rounded-full hover:text-[var(--pifix-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--pifix-primary)]"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
        {isLong && (
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-expanded={!collapsed}
            className="flex min-h-6 items-center gap-1 rounded hover:text-[var(--pifix-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--pifix-primary)]"
          >
            {collapsed ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />}
            {collapsed ? labels.expand : labels.collapse}
          </button>
        )}
      </div>
    </div>
  )
}

export function EvidencePanel({ evidence, language }: { evidence: EvidenceReport; language: Language }) {
  const labels = LABELS[language]
  const warnings: string[] = []
  if (evidence.numberWarning) warnings.push(`${labels.numberWarn}: ${evidence.flaggedNumbers.join(", ")}`)
  if (evidence.forecastRemoved) warnings.push(labels.forecastWarn)
  if (evidence.unverifiedLinks > 0) warnings.push(labels.linkWarn)

  const kinds = (Object.keys(evidence.counts) as StatementKind[]).filter((k) => evidence.counts[k] > 0)
  if (warnings.length === 0 && kinds.length === 0) return null

  return (
    <div className="mt-2 space-y-1.5 border-t border-[rgb(var(--pifix-primary-rgb)/0.15)] pt-2">
      {warnings.map((w) => (
        <p key={w} role="note" className="text-[11px] font-prompt text-[var(--pifix-error-ink)]">
          {w}
        </p>
      ))}
      {kinds.length > 0 && (
        <details className="text-[11px] font-prompt text-[var(--pifix-ink-faint)]">
          <summary className="cursor-pointer select-none rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--pifix-primary)]">
            {labels.evidence}:{" "}
            {kinds.map((k) => `${labels.kinds[k]} ${evidence.counts[k]}`).join(" / ")}
          </summary>
          <ul className="mt-1.5 space-y-1">
            {evidence.statements.map((s, i) => (
              <li key={`${i}-${s.text.slice(0, 12)}`} className="flex gap-1.5">
                <span className={`h-fit shrink-0 rounded px-1.5 py-0.5 font-semibold ${KIND_STYLE[s.kind]}`}>
                  {labels.kinds[s.kind]}
                </span>
                <span className="text-pretty">{s.text}</span>
              </li>
            ))}
          </ul>
          <p className="mt-1.5 text-pretty">{labels.basis}</p>
        </details>
      )}
    </div>
  )
}
