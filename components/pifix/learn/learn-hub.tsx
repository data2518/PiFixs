"use client"

import { Award, BookOpen, CheckCircle2, Flame, Globe, HeartHandshake, Pickaxe, ShieldAlert, ShieldCheck, TriangleAlert, Users, BookA, ChevronRight, Lock } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import type { Language } from "@/lib/i18n"
import { BADGES, CATEGORIES, LESSONS, getLessonMeta, pick, type Badge, type CategoryId } from "@/lib/learn-content"
import { badgeStatus, categoryProgress, currentStreak, isLessonPassed, type LearnProgress } from "@/hooks/use-learn-progress"
import { SourceTagChip } from "@/components/pifix/source-tag"

const CATEGORY_ICONS: Record<CategoryId, LucideIcon> = {
  basics: BookOpen,
  mining: Pickaxe,
  security: ShieldCheck,
  scams: TriangleAlert,
  mainnet: Globe,
  goodpioneer: HeartHandshake,
}

interface LearnHubProps {
  language: Language
  progress: LearnProgress
  selectedCategory: CategoryId
  onSelectCategory: (id: CategoryId) => void
  onOpenLesson: (id: string) => void
  onOpenScam: () => void
  onOpenGlossary: () => void
  onOpenCommunity: () => void
  onOpenBadge: (id: Badge["id"]) => void
}

function ProgressBar({ done, total, label }: { done: number; total: number; label: string }) {
  const percent = total === 0 ? 0 : (done / total) * 100
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={done}
      className="h-2 w-full overflow-hidden rounded-full bg-[var(--pifix-glass-border)]"
    >
      <div
        className="h-full rounded-full bg-gradient-to-r from-[var(--pifix-neon-purple)] to-[var(--pifix-neon-pink)] transition-[width] duration-500"
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}

export function LearnHub({
  language,
  progress,
  selectedCategory,
  onSelectCategory,
  onOpenLesson,
  onOpenScam,
  onOpenGlossary,
  onOpenCommunity,
  onOpenBadge,
}: LearnHubProps) {
  const th = language === "th"
  const streak = currentStreak(progress)
  const lessons = LESSONS.filter((lesson) => lesson.category === selectedCategory)

  const tiles: { icon: LucideIcon; title: string; note: string; onClick: () => void }[] = [
    { icon: ShieldAlert, title: th ? "ศูนย์เตือนภัยมิจฉาชีพ" : "Scam Alert Center", note: th ? "เช็กลิสต์สัญญาณอันตราย" : "Red-flag checklist", onClick: onOpenScam },
    { icon: BookA, title: th ? "พจนานุกรม" : "Glossary", note: th ? "ค้นหาคำศัพท์ Pi" : "Search Pi terms", onClick: onOpenGlossary },
    { icon: Users, title: th ? "มุมชุมชน" : "Community Corner", note: th ? "ลิงก์ทางการและเคล็ดลับ" : "Official links and tips", onClick: onOpenCommunity },
  ]

  return (
    <div className="space-y-5">
      <section className="glass-card neon-glow-shadow space-y-3 rounded-[20px] p-4">
        <div className="flex items-center gap-3">
          <span className="icon-chip-glossy flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[var(--pifix-neon-purple)] to-[var(--pifix-neon-pink)]">
            <Flame className="h-5 w-5 text-white" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-xl font-medium text-[var(--pifix-ink)] tabular-nums">
              {streak} {th ? "วัน" : streak === 1 ? "day" : "days"}
            </p>
            <p className="text-xs font-ui text-[var(--pifix-ink-faint)]">{th ? "เรียนต่อเนื่อง" : "Learning streak"}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {BADGES.map((badge) => {
            const status = badgeStatus(progress, badge.id)
            const earned = progress.badges.includes(badge.id) || status.unlocked
            return (
              <button
                key={badge.id}
                type="button"
                onClick={() => onOpenBadge(badge.id)}
                aria-label={`${pick(language, badge.name)} ${status.done}/${status.total}`}
                className={`button-modern flex flex-col items-center gap-1 rounded-2xl px-2 py-3 text-center ${
                  earned ? "bg-[var(--pifix-primary-surface-strong)]" : "bg-[var(--pifix-glass-bg)] opacity-60 grayscale"
                }`}
              >
                <Award className={`h-5 w-5 ${earned ? "text-[var(--pifix-primary)]" : "text-[var(--pifix-ink-ghost)]"}`} aria-hidden="true" />
                <p className="text-[11px] font-semibold font-ui leading-tight text-[var(--pifix-ink)]">{pick(language, badge.name)}</p>
                {earned ? (
                  <p className="text-[10px] font-ui leading-tight text-[var(--pifix-ink-faint)]">{th ? "ได้รับแล้ว" : "Earned"}</p>
                ) : (
                  <span className="w-full space-y-1">
                    <span className="block h-1 w-full overflow-hidden rounded-full bg-[var(--pifix-glass-border)]">
                      <span
                        className="block h-full rounded-full bg-[var(--pifix-ink-ghost)] transition-[width] duration-500"
                        style={{ width: `${status.total ? (status.done / status.total) * 100 : 0}%` }}
                      />
                    </span>
                    <span className="block text-[10px] font-ui tabular-nums leading-tight text-[var(--pifix-ink-faint)]">
                      {status.done}/{status.total}
                    </span>
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </section>

      <section className="space-y-3" aria-label={th ? "หมวดหมู่" : "Categories"}>
        <div className="scrollbar-hide -mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-1 [-webkit-overflow-scrolling:touch] sm:-mx-6 sm:px-6">
          {CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICONS[category.id]
            const { done, total } = categoryProgress(progress, category.id)
            const active = category.id === selectedCategory
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onSelectCategory(category.id)}
                aria-pressed={active}
                className={`button-modern glass-card neon-glow-shadow flex min-w-[200px] shrink-0 snap-start flex-col gap-3 rounded-[20px] p-4 text-left ${
                  active ? "neon-border ring-2 ring-[var(--pifix-primary)]" : ""
                }`}
              >
                <span className="icon-chip-glossy flex h-9 w-9 items-center justify-center rounded-[12px] bg-gradient-to-br from-[var(--pifix-neon-purple)] to-[var(--pifix-neon-blue)]">
                  <Icon className="h-4 w-4 text-white" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-semibold font-ui text-[var(--pifix-ink)]">{pick(language, category.title)}</span>
                  <span className="block text-xs font-ui text-[var(--pifix-ink-faint)]">{pick(language, category.blurb)}</span>
                </span>
                <span className="space-y-1">
                  <ProgressBar done={done} total={total} label={pick(language, category.title)} />
                  <span className="block text-xs font-ui tabular-nums text-[var(--pifix-ink-faint)]">
                    {done}/{total}
                  </span>
                </span>
              </button>
            )
          })}
        </div>

        <div className="space-y-2">
          {lessons.map((lesson, index) => {
            const passed = isLessonPassed(progress, lesson.id)
            const locked = index > 0 && !isLessonPassed(progress, lessons[index - 1].id) && !passed
            return (
              <button
                key={lesson.id}
                type="button"
                disabled={locked}
                onClick={() => onOpenLesson(lesson.id)}
                className={`button-modern glass-card flex w-full items-center gap-3 rounded-[20px] p-4 text-left ${
                  locked ? "cursor-not-allowed" : ""
                }`}
              >
                {locked ? (
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--pifix-primary-surface)]">
                    <Lock className="h-4 w-4 text-[var(--pifix-primary)]" strokeWidth={2} aria-hidden="true" />
                  </span>
                ) : (
                  <CheckCircle2
                    className={`h-6 w-6 shrink-0 ${passed ? "text-[var(--pifix-success)]" : "text-[var(--pifix-ink-faint)]"}`}
                    aria-label={passed ? (th ? "เรียนจบแล้ว" : "Completed") : undefined}
                    aria-hidden={passed ? undefined : true}
                  />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-semibold font-ui leading-relaxed text-[var(--pifix-ink)]">{pick(language, lesson.title)}</span>
                  {locked && (
                    <span className="block text-sm font-ui font-medium leading-relaxed text-[var(--pifix-primary)]">
                      {th ? "ผ่านบทก่อนหน้าเพื่อปลดล็อก" : "Pass the previous lesson to unlock"}
                    </span>
                  )}
                  <span className="mt-0.5 flex flex-wrap items-center gap-2 text-xs font-ui text-[var(--pifix-ink-faint)]">
                    <SourceTagChip kind={getLessonMeta(lesson.id).tag} />
                    <span>
                      {lesson.minutes} {th ? "นาที" : "min"} · {lesson.quiz.length} {th ? "คำถาม" : "questions"}
                    </span>
                  </span>
                </span>
                {locked ? (
                  <span className="sr-only">{th ? "ล็อกอยู่" : "Locked"}</span>
                ) : (
                  <ChevronRight className="h-4 w-4 shrink-0 text-[var(--pifix-ink-faint)]" aria-hidden="true" />
                )}
              </button>
            )
          })}
        </div>
      </section>

      <section className="space-y-2">
        {tiles.map((tile) => {
          const Icon = tile.icon
          return (
            <button
              key={tile.title}
              type="button"
              onClick={tile.onClick}
              className="button-modern glass-card neon-glow-shadow flex w-full items-center gap-3 rounded-[20px] p-4 text-left"
            >
              <span className="icon-chip-glossy flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-gradient-to-br from-[var(--pifix-neon-blue)] to-[var(--pifix-neon-pink)]">
                <Icon className="h-4 w-4 text-white" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold font-ui leading-relaxed text-[var(--pifix-ink)]">{tile.title}</span>
                <span className="block text-sm font-ui leading-relaxed text-[var(--pifix-ink-faint)]">{tile.note}</span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-[var(--pifix-ink-ghost)]" aria-hidden="true" />
            </button>
          )
        })}
      </section>
    </div>
  )
}
