"use client"

import { useState } from "react"
import { CheckCircle2, ExternalLink, MessageCircle, RotateCcw, XCircle } from "lucide-react"
import type { Language } from "@/lib/i18n"
import { getLessonMeta, pick, type Bilingual, type Lesson } from "@/lib/learn-content"
import { SourceTagChip } from "@/components/pifix/source-tag"
import { GlossaryText } from "./glossary-text"

interface LessonViewProps {
  language: Language
  lesson: Lesson
  onComplete: (lessonId: string, score: number, total: number) => boolean
  onAsk: (topic: Bilingual) => void
  onBack: () => void
}

type Stage = "read" | "quiz" | "result"

const primaryButton =
  "button-modern icon-chip-glossy w-full rounded-2xl bg-gradient-to-br from-[var(--pifix-neon-purple)] via-[var(--pifix-neon-blue)] to-[var(--pifix-neon-pink)] py-3 text-white font-semibold font-ui neon-glow-shadow-lg"
const secondaryButton =
  "button-modern glass-card neon-border flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-semibold font-ui text-[var(--pifix-primary)]"

export function LessonView({ language, lesson, onComplete, onAsk, onBack }: LessonViewProps) {
  const th = language === "th"
  const [stage, setStage] = useState<Stage>("read")
  const [step, setStep] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [passed, setPassed] = useState(false)

  const meta = getLessonMeta(lesson.id)
  const total = lesson.quiz.length
  const question = lesson.quiz[step]

  const startQuiz = () => {
    setStep(0)
    setSelected(null)
    setScore(0)
    setStage("quiz")
  }

  const choose = (index: number) => {
    if (selected !== null) return
    setSelected(index)
    if (index === question.answer) setScore((value) => value + 1)
  }

  const next = () => {
    if (step + 1 < total) {
      setStep(step + 1)
      setSelected(null)
      return
    }
    setPassed(onComplete(lesson.id, score, total))
    setStage("result")
  }

  const askButton = (
    <button type="button" onClick={() => onAsk(lesson.title)} className={secondaryButton}>
      <MessageCircle className="h-4 w-4" aria-hidden="true" />
      {th ? "ถาม PiFix เพิ่มเติม" : "Ask PiFix more"}
    </button>
  )

  if (stage === "read") {
    return (
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-bold font-ui text-[var(--pifix-ink)]">{pick(language, lesson.title)}</h2>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <SourceTagChip kind={meta.tag} />
            <span className="text-xs font-ui text-[var(--pifix-ink-faint)]">
              {lesson.minutes} {th ? "นาที" : "min"}
            </span>
          </div>
        </div>
        <div className="glass-card neon-glow-shadow space-y-3 rounded-[20px] p-4">
          {lesson.body.map((paragraph, i) => {
            const tag = lesson.tags?.[i]
            return (
              <div key={i} className="space-y-1.5">
                {tag && <SourceTagChip kind={tag} />}
                <GlossaryText text={pick(language, paragraph)} language={language} />
              </div>
            )
          })}
          <p className="text-xs font-ui text-[var(--pifix-ink-faint)]">
            {th ? "แตะคำที่ขีดเส้นเพื่อดูความหมาย" : "Tap an underlined term to see its meaning."}
          </p>
          <a
            href={meta.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold font-ui text-[var(--pifix-primary)] underline underline-offset-2"
          >
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
            {th ? "แหล่งข้อมูลทางการ: " : "Official source: "}
            {meta.sourceUrl.replace("https://", "")}
          </a>
        </div>
        <button type="button" onClick={startQuiz} className={primaryButton}>
          {th ? "เริ่มแบบทดสอบ" : "Start quiz"} ({total})
        </button>
        {askButton}
        <button type="button" onClick={onBack} className="w-full py-2 text-sm font-ui text-[var(--pifix-ink-faint)]">
          {th ? "กลับ" : "Back"}
        </button>
      </div>
    )
  }

  if (stage === "quiz") {
    return (
      <div className="space-y-4">
        <p className="text-xs font-ui text-[var(--pifix-ink-faint)]">
          {th ? "คำถาม" : "Question"} {step + 1}/{total}
        </p>
        <div className="glass-card neon-glow-shadow space-y-3 rounded-[20px] p-4">
          <h2 className="text-base font-semibold font-ui text-[var(--pifix-ink)]">{pick(language, question.question)}</h2>
          <div className="space-y-2">
            {question.options.map((option, index) => {
              const answered = selected !== null
              const isCorrect = index === question.answer
              const isChosen = index === selected
              const stateClass = !answered
                ? "bg-[var(--pifix-glass-bg)] text-[var(--pifix-ink)]"
                : isCorrect
                  ? "bg-[var(--pifix-primary-surface-strong)] text-[var(--pifix-ink)] ring-2 ring-[var(--pifix-success)]"
                  : isChosen
                    ? "bg-[var(--pifix-error-surface)] text-[var(--pifix-error-ink)] ring-2 ring-[var(--pifix-error)]"
                    : "bg-[var(--pifix-glass-bg)] text-[var(--pifix-ink-faint)]"
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => choose(index)}
                  disabled={answered}
                  className={`flex w-full items-center gap-2 rounded-2xl px-3 py-3 text-left text-sm font-ui ${stateClass}`}
                >
                  <span className="flex-1">{pick(language, option)}</span>
                  {answered && isCorrect && <CheckCircle2 className="h-4 w-4 text-[var(--pifix-success)]" aria-label={th ? "ถูก" : "Correct"} />}
                  {answered && isChosen && !isCorrect && <XCircle className="h-4 w-4 text-[var(--pifix-error)]" aria-label={th ? "ผิด" : "Wrong"} />}
                </button>
              )
            })}
          </div>
        </div>
        {selected !== null && (
          <button type="button" onClick={next} className={primaryButton}>
            {step + 1 < total ? (th ? "ข้อต่อไป" : "Next") : th ? "ดูผล" : "See result"}
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="glass-card neon-glow-shadow space-y-2 rounded-[20px] p-5 text-center">
        <p className="font-display text-4xl font-medium text-[var(--pifix-primary)] tabular-nums">
          {score}/{total}
        </p>
        <p className="text-sm font-semibold font-ui text-[var(--pifix-ink)]">
          {passed
            ? th ? "ผ่านบทเรียนนี้แล้ว" : "Lesson complete"
            : th ? "ยังไม่ผ่าน ลองอีกครั้ง" : "Not passed yet, try again"}
        </p>
        <p className="text-xs font-ui text-[var(--pifix-ink-faint)]">
          {th ? "ต้องตอบถูกอย่างน้อย 2 จาก 3 ข้อจึงจะผ่าน" : "You need at least 2 of 3 correct to pass."}
        </p>
      </div>
      <button type="button" onClick={startQuiz} className={secondaryButton}>
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        {th ? "ทำแบบทดสอบอีกครั้ง" : "Retake quiz"}
      </button>
      {askButton}
      <button type="button" onClick={onBack} className={primaryButton}>
        {th ? "กลับไปบทเรียน" : "Back to lessons"}
      </button>
    </div>
  )
}
