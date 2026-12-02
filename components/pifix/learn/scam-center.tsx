"use client"

import { useEffect, useState } from "react"
import { CircleCheck, CircleX, MessageCircle, RotateCcw, ShieldCheck, TriangleAlert } from "lucide-react"
import type { Language } from "@/lib/i18n"
import { SCAM_ACTIONS, SCAM_FLAGS, SCAM_QUIZ, pick, type Bilingual } from "@/lib/learn-content"

interface ScamCenterProps {
  language: Language
  onAsk: (topic: Bilingual) => void
}

interface SavedState {
  checked: string[]
  answers: (number | null)[]
}

const STORAGE_KEY = "pifix_scam_center"
const EMPTY_ANSWERS: (number | null)[] = SCAM_QUIZ.map(() => null)

function loadState(): SavedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { checked: [], answers: EMPTY_ANSWERS }
    const parsed = JSON.parse(raw) as Partial<SavedState>
    const checked = Array.isArray(parsed.checked)
      ? parsed.checked.filter((id) => SCAM_FLAGS.some((flag) => flag.id === id))
      : []
    const answers = SCAM_QUIZ.map((question, index) => {
      const value = Array.isArray(parsed.answers) ? parsed.answers[index] : null
      return typeof value === "number" && value >= 0 && value < question.options.length ? value : null
    })
    return { checked, answers }
  } catch {
    return { checked: [], answers: EMPTY_ANSWERS }
  }
}

export function ScamCenter({ language, onAsk }: ScamCenterProps) {
  const th = language === "th"
  const [checked, setChecked] = useState<string[]>([])
  const [answers, setAnswers] = useState<(number | null)[]>(EMPTY_ANSWERS)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const saved = loadState()
    setChecked(saved.checked)
    setAnswers(saved.answers)
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (!loaded) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ checked, answers }))
    } catch {
      // Storage can be unavailable (private mode); progress then lasts for this visit only.
    }
  }, [checked, answers, loaded])

  const toggle = (id: string) =>
    setChecked((current) => (current.includes(id) ? current.filter((value) => value !== id) : [...current, id]))

  const answer = (questionIndex: number, optionIndex: number) =>
    setAnswers((current) => current.map((value, index) => (index === questionIndex && value === null ? optionIndex : value)))

  const resetQuiz = () => setAnswers(EMPTY_ANSWERS)

  const critical = SCAM_FLAGS.some((flag) => flag.critical && checked.includes(flag.id))
  const warning = checked.length > 0
  const answered = answers.filter((value) => value !== null).length
  const score = SCAM_QUIZ.filter((question, index) => answers[index] === question.answer).length
  const finished = answered === SCAM_QUIZ.length

  const verdict = critical
    ? th
      ? "อันตรายมาก: ห้ามแชร์ Passphrase 24 คำของคุณ"
      : "Critical: never share your 24-word Passphrase."
    : warning
      ? th
        ? "พบสัญญาณอันตราย: ตรวจสอบลิงก์และใช้แอปทางการ"
        : "Red flags found: verify links and use official apps."
      : th
        ? "ติ๊กข้อที่ตรงกับสิ่งที่คุณเจอ"
        : "Tick anything that matches what you are seeing."

  const askTopic: Bilingual = { th: "การป้องกันมิจฉาชีพ Pi", en: "Pi scam protection" }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold font-ui text-[var(--pifix-ink)]">{th ? "ศูนย์เตือนภัยมิจฉาชีพ" : "Scam Alert Center"}</h2>

      <div
        role="status"
        className={`flex items-start gap-2 rounded-[20px] p-4 text-sm font-semibold font-ui ${
          warning
            ? "bg-[var(--pifix-error-surface)] text-[var(--pifix-error-ink)]"
            : "glass-card text-[var(--pifix-ink)]"
        }`}
      >
        <TriangleAlert
          className={`mt-0.5 h-4 w-4 shrink-0 ${warning ? "text-[var(--pifix-error)]" : "text-[var(--pifix-primary)]"}`}
          aria-hidden="true"
        />
        <span>{verdict}</span>
      </div>

      <fieldset className="glass-card neon-glow-shadow space-y-2 rounded-[20px] p-4">
        <legend className="px-1 text-sm font-semibold font-ui text-[var(--pifix-primary)]">
          {th ? "สัญญาณอันตราย" : "Red flags"}
        </legend>
        {SCAM_FLAGS.map((flag) => (
          <label
            key={flag.id}
            className="flex items-start gap-3 rounded-2xl bg-[var(--pifix-glass-bg)] px-3 py-2.5 text-sm font-ui text-[var(--pifix-ink)]"
          >
            <input
              type="checkbox"
              checked={checked.includes(flag.id)}
              onChange={() => toggle(flag.id)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--pifix-error)]"
            />
            <span>{pick(language, flag.text)}</span>
          </label>
        ))}
      </fieldset>

      <section className="glass-card neon-glow-shadow rounded-[20px] p-4" aria-labelledby="scam-actions-title">
        <h3 id="scam-actions-title" className="flex items-center gap-2 text-sm font-semibold font-ui text-[var(--pifix-primary)]">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          {th ? "สิ่งที่ควรทำ" : "What to do"}
        </h3>
        <ul className="mt-2 space-y-2">
          {SCAM_ACTIONS.map((action) => (
            <li
              key={action.en}
              className="flex items-center gap-3 rounded-2xl bg-[var(--pifix-glass-bg)] px-3 py-2.5 text-sm font-ui text-[var(--pifix-ink)]"
            >
              <CircleCheck className="h-4 w-4 shrink-0 text-[var(--pifix-primary)]" aria-hidden="true" />
              <span>{pick(language, action)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3" aria-labelledby="scam-quiz-title">
        <div className="flex items-center justify-between gap-2">
          <h3 id="scam-quiz-title" className="text-sm font-semibold font-ui text-[var(--pifix-primary)]">
            {th ? "แบบทดสอบ 3 ข้อ" : "3-question quiz"}
          </h3>
          <span className="text-xs font-ui text-[var(--pifix-ink-faint)]">
            {th ? `ตอบแล้ว ${answered}/${SCAM_QUIZ.length}` : `Answered ${answered}/${SCAM_QUIZ.length}`}
          </span>
        </div>

        {SCAM_QUIZ.map((question, questionIndex) => {
          const selected = answers[questionIndex]
          const done = selected !== null
          return (
            <div key={questionIndex} className="glass-card neon-glow-shadow space-y-2 rounded-[20px] p-4">
              <p className="text-sm font-semibold font-ui text-[var(--pifix-ink)]">
                {questionIndex + 1}. {pick(language, question.question)}
              </p>
              <div className="space-y-2" role="group" aria-label={pick(language, question.question)}>
                {question.options.map((option, optionIndex) => {
                  const isCorrect = optionIndex === question.answer
                  const isSelected = selected === optionIndex
                  const tone = !done
                    ? "bg-[var(--pifix-glass-bg)] text-[var(--pifix-ink)]"
                    : isCorrect
                      ? "border border-[var(--pifix-primary)] bg-[var(--pifix-glass-bg)] text-[var(--pifix-ink)]"
                      : isSelected
                        ? "bg-[var(--pifix-error-surface)] text-[var(--pifix-error-ink)]"
                        : "bg-[var(--pifix-glass-bg)] text-[var(--pifix-ink-faint)]"
                  return (
                    <button
                      key={optionIndex}
                      type="button"
                      disabled={done}
                      onClick={() => answer(questionIndex, optionIndex)}
                      aria-pressed={isSelected}
                      className={`flex w-full items-start gap-2 rounded-2xl px-3 py-2.5 text-left text-sm font-ui ${tone}`}
                    >
                      {done && isCorrect && (
                        <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--pifix-primary)]" aria-hidden="true" />
                      )}
                      {done && isSelected && !isCorrect && (
                        <CircleX className="mt-0.5 h-4 w-4 shrink-0 text-[var(--pifix-error)]" aria-hidden="true" />
                      )}
                      <span>{pick(language, option)}</span>
                    </button>
                  )
                })}
              </div>
              {done && (
                <p role="status" className="rounded-2xl bg-[var(--pifix-glass-bg)] px-3 py-2.5 text-sm font-ui leading-relaxed text-[var(--pifix-ink)]">
                  <span className="font-semibold">
                    {selected === question.answer ? (th ? "ถูกต้อง" : "Correct") : th ? "ยังไม่ถูก" : "Not quite"}
                    {": "}
                  </span>
                  {pick(language, question.explanation)}
                </p>
              )}
            </div>
          )
        })}

        {finished && (
          <div role="status" className="glass-card neon-border flex items-center justify-between gap-3 rounded-[20px] p-4">
            <p className="text-sm font-semibold font-ui text-[var(--pifix-ink)]">
              {th ? `คะแนนของคุณ ${score}/${SCAM_QUIZ.length}` : `Your score: ${score}/${SCAM_QUIZ.length}`}
            </p>
            <button
              type="button"
              onClick={resetQuiz}
              className="button-modern flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold font-ui text-[var(--pifix-primary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {th ? "ทำใหม่" : "Retry"}
            </button>
          </div>
        )}
      </section>

      <button
        type="button"
        onClick={() => onAsk(askTopic)}
        className="button-modern glass-card neon-border flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-semibold font-ui text-[var(--pifix-primary)]"
      >
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
        {th ? "ถาม PiFix เกี่ยวกับมิจฉาชีพ" : "Ask PiFix about scams"}
      </button>
    </div>
  )
}
