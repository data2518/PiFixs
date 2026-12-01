"use client"

import { useState } from "react"
import { Check, HeartHandshake, HelpCircle, PartyPopper } from "lucide-react"
import type { Language } from "@/lib/i18n"
import { pick, type Bilingual } from "@/lib/learn-content"
import { CHECKLIST_ITEMS, useGoodPioneerChecklist } from "@/hooks/use-good-pioneer-checklist"

const EXPLANATIONS: Record<string, Bilingual> = {
  "real-name": {
    th: "KYC ตรวจสอบบัตรประจำตัวกับโปรไฟล์ของคุณ ชื่อจริงที่ตรงกันช่วยลดโอกาสถูกปฏิเสธ",
    en: "KYC compares your ID with your profile. A matching real name lowers the chance of rejection.",
  },
  "one-account": {
    th: "หนึ่งคนควรมีบัญชี Pi เพียงบัญชีเดียว การมีหลายบัญชีขัดกับกฎของ Pi",
    en: "One person should have only one Pi account. Multiple accounts go against Pi's rules.",
  },
  kyc: {
    th: "KYC ฟรีและทำได้เฉพาะในแอป Pi ทางการ อย่าจ่ายเงินหรือส่งบัตรให้ใครนอกแอป",
    en: "KYC is free and only done inside the official Pi app. Never pay anyone or send your ID outside the app.",
  },
  "mainnet-2fa": {
    th: "Mainnet Checklist คือขั้นตอนในแอป Pi ทางการเพื่อเตรียมบัญชีของคุณ ทำทีละข้อในแอปเท่านั้น และอย่าแชร์ Passphrase 24 คำให้ใคร",
    en: "The Mainnet Checklist is the set of steps in the official Pi app that prepare your account. Do each step only inside the app, and never share your 24-word Passphrase.",
  },
  "mine-daily": {
    th: "กดขุดวันละครั้งเพื่อให้เซสชัน 24 ชั่วโมงของคุณต่อเนื่อง",
    en: "Tap mine once a day so your 24-hour session stays continuous.",
  },
}

function copyFor(language: Language) {
  const th = language === "th"
  return {
    title: "Good Pioneer Checklist",
    help: th ? "คำอธิบาย" : "Explain",
    progress: th ? "ความคืบหน้า" : "Progress",
    done: th ? "ครบทุกข้อแล้ว เก่งมาก Pioneer!" : "All done. Great work, Pioneer!",
    keepGoing: th ? "ติ๊กต่อเพื่อเพิ่มความคืบหน้า" : "Keep ticking to build your progress",
  }
}

export function GoodPioneerChecklist({ language }: { language: Language }) {
  const { checked, toggle } = useGoodPioneerChecklist()
  const [openHelp, setOpenHelp] = useState<string | null>(null)
  const copy = copyFor(language)
  const total = CHECKLIST_ITEMS.length
  const percent = Math.round((checked.length / total) * 100)
  const complete = checked.length === total

  return (
    <section className="glass-card neon-glow-shadow rounded-[24px] p-4 space-y-3" aria-label={copy.title}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="icon-chip-glossy flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--pifix-neon-purple)] to-[var(--pifix-neon-pink)]">
            <HeartHandshake className="h-4.5 w-4.5 text-white" strokeWidth={1.75} />
          </span>
          <p className="text-base font-semibold font-ui text-[var(--pifix-ink)]">{copy.title}</p>
        </div>
        <span className="rounded-full bg-[var(--pifix-primary-surface)] px-2.5 py-1 text-sm font-semibold font-ui text-[var(--pifix-primary)] tabular-nums">
          {checked.length}/{total}
        </span>
      </div>

      <div className="space-y-1.5">
        <div
          role="progressbar"
          aria-label={copy.progress}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={checked.length}
          className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--pifix-glass-border)]"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[var(--pifix-neon-purple)] to-[var(--pifix-neon-pink)] transition-[width] duration-500 ease-out"
            style={{ width: `${percent}%` }}
          />
        </div>
        <p
          aria-live="polite"
          className="flex items-center gap-1.5 text-sm font-ui font-medium text-[var(--pifix-ink-faint)]"
        >
          {complete ? (
            <>
              <PartyPopper className="h-4 w-4 text-[var(--pifix-success)]" aria-hidden="true" />
              <span className="text-[var(--pifix-success)]">{copy.done}</span>
            </>
          ) : (
            <span>
              {percent}% · {copy.keepGoing}
            </span>
          )}
        </p>
      </div>

      <ul className="flex flex-col gap-2">
        {CHECKLIST_ITEMS.map((item) => {
          const done = checked.includes(item.id)
          const helpOpen = openHelp === item.id
          const helpId = `checklist-help-${item.id}`
          return (
            <li key={item.id} className="space-y-1.5">
              <div className="flex items-stretch gap-1.5">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={done}
                  onClick={() => toggle(item.id)}
                  className={`button-modern flex min-h-11 min-w-0 flex-1 items-center gap-2.5 rounded-2xl border px-3 py-2 text-left transition-colors duration-300 ${
                    done
                      ? "border-[var(--pifix-success)] bg-[var(--pifix-primary-surface)]"
                      : "border-transparent bg-[var(--pifix-glass-bg)]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                      done
                        ? "scale-110 border-[var(--pifix-success)] bg-[var(--pifix-success)]"
                        : "scale-100 border-[var(--pifix-ink-faint)] bg-transparent"
                    }`}
                  >
                    <Check
                      strokeWidth={3}
                      className={`h-3.5 w-3.5 text-white transition-all duration-300 ${
                        done ? "scale-100 opacity-100" : "scale-50 opacity-0"
                      }`}
                    />
                  </span>
                  <span
                    className={`text-[15px] font-ui font-medium leading-snug transition-colors ${
                      done ? "text-[var(--pifix-ink-faint)] line-through" : "text-[var(--pifix-ink)]"
                    }`}
                  >
                    {pick(language, item.label)}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setOpenHelp(helpOpen ? null : item.id)}
                  aria-expanded={helpOpen}
                  aria-controls={helpId}
                  aria-label={`${copy.help}: ${pick(language, item.label)}`}
                  className="button-modern flex w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--pifix-glass-bg)] text-[var(--pifix-primary)]"
                >
                  <HelpCircle className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>
              {helpOpen && EXPLANATIONS[item.id] && (
                <p
                  id={helpId}
                  className="rounded-2xl bg-[var(--pifix-primary-surface)] px-3 py-2.5 text-sm font-ui leading-relaxed text-[var(--pifix-ink)]"
                >
                  {pick(language, EXPLANATIONS[item.id])}
                </p>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
