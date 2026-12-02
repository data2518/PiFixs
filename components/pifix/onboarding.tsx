"use client"

import { useEffect, useState } from "react"
import { Sparkles, MessageCircle, Trophy, ArrowRight } from "lucide-react"
import type { Language } from "@/lib/i18n"
import { t } from "@/lib/i18n"

// ~3.4s per step x 3 steps = a ~10 second guided intro, auto-advancing.
const STEP_DURATION = 3400

interface OnboardingProps {
  language: Language
  onDone: () => void
}

export function Onboarding({ language, onDone }: OnboardingProps) {
  const [step, setStep] = useState(0)

  const steps = [
    { icon: Sparkles, title: t(language, "onboardingStep1Title"), desc: t(language, "onboardingStep1Desc") },
    { icon: MessageCircle, title: t(language, "onboardingStep2Title"), desc: t(language, "onboardingStep2Desc") },
    { icon: Trophy, title: t(language, "onboardingStep3Title"), desc: t(language, "onboardingStep3Desc") },
  ]
  const isLast = step === steps.length - 1
  const ActiveIcon = steps[step].icon

  useEffect(() => {
    const timer = setTimeout(() => {
      if (step < steps.length - 1) {
        setStep((s) => s + 1)
      } else {
        onDone()
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, STEP_DURATION)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step])

  return (
    <div className="h-[100dvh] min-h-[100svh] flex flex-col bg-gradient-to-br from-[var(--pifix-bg)] via-[var(--pifix-surface)] to-[var(--pifix-primary-surface-soft)] px-6 py-6">
      <div className="flex gap-1.5 pt-2">
        {steps.map((_, i) => (
          <div key={i} className="flex-1 h-1 rounded-full bg-[var(--pifix-onboarding-track)] overflow-hidden">
            <div
              className={`h-full bg-[var(--pifix-primary)] ${
                i < step ? "w-full" : i === step ? "onboarding-progress" : "w-0"
              }`}
              style={i === step ? { animationDuration: `${STEP_DURATION}ms` } : undefined}
            />
          </div>
        ))}
      </div>

      <button
        onClick={onDone}
        className="self-end mt-4 text-sm font-prompt font-medium text-[var(--pifix-ink-faint)] hover:text-[var(--pifix-primary)] transition-colors"
      >
        {t(language, "onboardingSkip")}
      </button>

      <div className="flex-1 flex flex-col items-center justify-center text-center gap-6 -mt-8">
        <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-[var(--pifix-primary)] to-[var(--pifix-primary-light)] flex items-center justify-center shadow-pifix-primary-lg">
          <ActiveIcon className="w-11 h-11 text-white" strokeWidth={1.5} />
        </div>
        <div className="space-y-3 max-w-xs">
          <h2 className="text-2xl font-bold font-prompt text-[var(--pifix-ink)] text-balance">{steps[step].title}</h2>
          <p className="text-sm font-prompt text-[var(--pifix-ink-muted)] leading-relaxed text-pretty">
            {steps[step].desc}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center gap-2 pb-2">
        {steps.map((_, i) => (
          <button
            key={i}
            onClick={() => setStep(i)}
            aria-label={`step-${i + 1}`}
            className={`h-2 rounded-full transition-all ${
              i === step ? "w-6 bg-[var(--pifix-primary)]" : "w-2 bg-[var(--pifix-onboarding-track)]"
            }`}
          />
        ))}
      </div>

      <button
        onClick={() => (isLast ? onDone() : setStep((s) => s + 1))}
        className="button-modern mt-4 w-full py-4 rounded-2xl bg-gradient-to-r from-[var(--pifix-primary)] to-[var(--pifix-primary-light)] text-white font-semibold font-prompt flex items-center justify-center gap-2 shadow-pifix-primary-lg"
      >
        {isLast ? t(language, "onboardingStart") : t(language, "onboardingNext")}
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  )
}
