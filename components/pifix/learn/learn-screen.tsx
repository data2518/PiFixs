"use client"

import { useEffect, useRef, useState, type UIEvent } from "react"
import { ArrowLeft } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { PASS_SCORE, useLearnProgress } from "@/hooks/use-learn-progress"
import { t, type AppLanguage, type Language } from "@/lib/i18n"
import { getLessonForLevel } from "@/lib/learn-advanced"
import { awardBadge, awardQuiz, type ExperienceLevel } from "@/lib/profile-store"
import { getLesson, pick, type Badge, type Bilingual, type CategoryId } from "@/lib/learn-content"
import { BadgeModal } from "./badge-modal"
import { CommunityCorner } from "./community-corner"
import { GlossaryView } from "./glossary-view"
import { LearnHub } from "./learn-hub"
import { LessonView } from "./lesson-view"
import { ScamCenter } from "./scam-center"

interface LearnScreenProps {
  language: Language
  level: ExperienceLevel
  onSelectLanguage?: (language: AppLanguage) => void
  onAskMore: (query: string) => void
  initialCategory?: CategoryId
}

type View =
  | { name: "hub" }
  | { name: "lesson"; id: string }
  | { name: "glossary" }
  | { name: "scam" }
  | { name: "community" }

const LEARN_VIEW_KEY = "pifix_learn_view"
const LEARN_SCROLL_KEY = "pifix_learn_scroll"

// Lessons depend on an id, so only the list-style views are restored.
function readStoredView(): View {
  if (typeof window === "undefined") return { name: "hub" }
  try {
    const name = window.sessionStorage.getItem(LEARN_VIEW_KEY)
    if (name === "glossary" || name === "scam" || name === "community") return { name }
  } catch {
    // Storage can be unavailable in private or embedded browsers.
  }
  return { name: "hub" }
}

export function LearnScreen({ language, level, onAskMore, initialCategory }: LearnScreenProps) {
  const th = language === "th"
  const { toast } = useToast()
  const { progress, completeQuiz, markRead, visitCommunity } = useLearnProgress()
  const [view, setView] = useState<View>(readStoredView)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    try {
      window.sessionStorage.setItem(LEARN_VIEW_KEY, view.name)
    } catch {
      // Storage can be unavailable in private or embedded browsers.
    }
  }, [view.name])

  // Put the list back where the user left it after returning from an external link.
  useEffect(() => {
    let top = 0
    try {
      const saved = window.sessionStorage.getItem(LEARN_SCROLL_KEY)
      const [name, value] = (saved ?? "").split(":")
      if (name === view.name) top = Number(value) || 0
    } catch {
      top = 0
    }
    if (top <= 0) return
    const frame = requestAnimationFrame(() => {
      if (scrollRef.current) scrollRef.current.scrollTop = top
    })
    return () => cancelAnimationFrame(frame)
    // Restore once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const saveScroll = (event: UIEvent<HTMLDivElement>) => {
    try {
      window.sessionStorage.setItem(LEARN_SCROLL_KEY, `${view.name}:${event.currentTarget.scrollTop}`)
    } catch {
      // Storage can be unavailable in private or embedded browsers.
    }
  }
  const [openBadge, setOpenBadge] = useState<Badge["id"] | null>(null)
  const [category, setCategory] = useState<CategoryId>(initialCategory ?? "basics")

  const announceBadges = (badges: Badge[]) => {
    badges.forEach((badge) => {
      const gained = awardBadge(badge.id, badge.name)
      toast({
        title: `${th ? "ได้รับเหรียญตรา" : "Badge earned"}: ${pick(language, badge.name)}`,
        description: gained > 0 ? `+${gained} ${th ? "แต้ม" : "points"}` : undefined,
      })
    })
  }

  const handleComplete = (lessonId: string, score: number, total: number) => {
    const result = completeQuiz(lessonId, score, total)
    const source = getLesson(lessonId)
    if (result.passed && source) {
      const gained = awardQuiz(lessonId, source.title, score, total, PASS_SCORE)
      if (gained > 0) {
        toast({ title: `+${gained}`, description: th ? "แต้มจากแบบทดสอบ" : "Points from quiz" })
      }
    }
    announceBadges(result.newBadges)
    return result.passed
  }

  const handleAsk = (topic: Bilingual) => {
    const title = pick(language, topic)
    onAskMore(th ? `ขอข้อมูลเพิ่มเติมเกี่ยวกับ: ${title}` : `Tell me more about: ${title}`)
  }

  const baseLesson = view.name === "lesson" ? getLesson(view.id) : undefined
  const lesson = baseLesson ? getLessonForLevel(baseLesson, level) : undefined

  return (
    <div className="flex h-full flex-col">
      <header className="flex shrink-0 items-start justify-between gap-3 px-5 pb-2 pt-6 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          {view.name !== "hub" && (
            <button
              type="button"
              onClick={() => setView({ name: "hub" })}
              aria-label={t(language, "backButton")}
              className="button-modern glass-card flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
            >
              <ArrowLeft className="h-4 w-4 text-[var(--pifix-ink)]" aria-hidden="true" />
            </button>
          )}
          <div className="min-w-0">
            <h1 className="text-xl font-bold font-ui text-[var(--pifix-ink)]">{t(language, "tabLearn")}</h1>
            <p className="text-xs font-ui text-[var(--pifix-ink-faint)]">{t(language, "learnSubtitle")}</p>
          </div>
        </div>
      </header>

      <div ref={scrollRef} onScroll={saveScroll} className="scrollbar-hide min-h-0 flex-1 overflow-y-auto px-5 pb-6 pt-2 sm:px-6">
        {view.name === "hub" && (
          <LearnHub
            language={language}
            progress={progress}
            selectedCategory={category}
            onSelectCategory={setCategory}
            onOpenLesson={(id) => {
              announceBadges(markRead(id))
              setView({ name: "lesson", id })
            }}
            onOpenBadge={setOpenBadge}
            onOpenScam={() => setView({ name: "scam" })}
            onOpenGlossary={() => setView({ name: "glossary" })}
            onOpenCommunity={() => setView({ name: "community" })}
          />
        )}
        {view.name === "lesson" && lesson && (
          <LessonView
            key={`${lesson.id}-${level}`}
            language={language}
            lesson={lesson}
            onComplete={handleComplete}
            onAsk={handleAsk}
            onBack={() => setView({ name: "hub" })}
          />
        )}
        {view.name === "glossary" && <GlossaryView language={language} />}
        {view.name === "scam" && <ScamCenter language={language} onAsk={handleAsk} />}
        {view.name === "community" && (
          <CommunityCorner language={language} onVisit={() => announceBadges(visitCommunity())} />
        )}
      </div>

      <BadgeModal language={language} progress={progress} badgeId={openBadge} onClose={() => setOpenBadge(null)} />

      <footer className="shrink-0 px-5 pb-3 text-center sm:px-6">
        <p className="text-[11px] font-ui text-[var(--pifix-ink-faint)]">
          {t(language, "disclaimer")}
        </p>
      </footer>
    </div>
  )
}
