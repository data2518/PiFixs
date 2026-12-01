"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { BADGES, CATEGORIES, LESSONS, type Badge, type Bilingual, type CategoryId } from "@/lib/learn-content"

const STORAGE_KEY = "pifix_learn_progress"
export const PASS_SCORE = 2

export interface LearnProgress {
  lessons: Record<string, { best: number; total: number }>
  badges: Badge["id"][]
  streak: { count: number; last: string | null }
  visitedCommunity: boolean
  read: string[]
}

const EMPTY: LearnProgress = {
  lessons: {},
  badges: [],
  streak: { count: 0, last: null },
  visitedCommunity: false,
  read: [],
}

function dayKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

function yesterdayKey(): string {
  const date = new Date()
  date.setDate(date.getDate() - 1)
  return dayKey(date)
}

export function isLessonPassed(progress: LearnProgress, lessonId: string): boolean {
  const entry = progress.lessons[lessonId]
  return !!entry && entry.best >= PASS_SCORE
}

export function categoryProgress(progress: LearnProgress, categoryId: CategoryId) {
  const lessons = LESSONS.filter((lesson) => lesson.category === categoryId)
  const done = lessons.filter((lesson) => isLessonPassed(progress, lesson.id)).length
  return { done, total: lessons.length }
}

// A streak is only alive if the last learning day was today or yesterday.
export function currentStreak(progress: LearnProgress): number {
  const { count, last } = progress.streak
  if (!last) return 0
  return last === dayKey(new Date()) || last === yesterdayKey() ? count : 0
}

export interface BadgeRequirement {
  label: Bilingual
  done: number
  total: number
}

export interface BadgeStatus {
  unlocked: boolean
  done: number
  total: number
  mode: "single" | "or" | "and"
  requirements: BadgeRequirement[]
}

export function badgeStatus(progress: LearnProgress, id: Badge["id"]): BadgeStatus {
  const passedIn = (categories: CategoryId[]) => {
    const lessons = LESSONS.filter((lesson) => categories.includes(lesson.category))
    return { done: lessons.filter((lesson) => isLessonPassed(progress, lesson.id)).length, total: lessons.length }
  }

  if (id === "newbie") {
    const passed = LESSONS.filter((lesson) => isLessonPassed(progress, lesson.id)).length
    const done = Math.min(1, passed)
    return {
      unlocked: done === 1,
      done,
      total: 1,
      mode: "single",
      requirements: [{ label: { th: "ผ่านแบบทดสอบบทเรียนแรก", en: "Pass your first lesson quiz" }, done, total: 1 }],
    }
  }

  if (id === "guardian") {
    const lessons = passedIn(["security", "scams"])
    const read = progress.read.includes("good-2") ? 1 : 0
    const unlocked = (lessons.total > 0 && lessons.done === lessons.total) || read === 1
    return {
      unlocked,
      done: unlocked ? lessons.total : lessons.done,
      total: lessons.total,
      mode: "or",
      requirements: [
        { label: { th: "ผ่านทุกบทในหมวดความปลอดภัยและมิจฉาชีพ", en: "Pass all Security & Scam lessons" }, ...lessons },
        { label: { th: "อ่านบทความความปลอดภัยของ Pioneer ที่ดี", en: "Read the Good Pioneer security article" }, done: read, total: 1 },
      ],
    }
  }

  const lessons = passedIn(["mining"])
  const read = progress.read.includes("good-4") ? 1 : 0
  const total = lessons.total + 1
  const done = lessons.done + read
  return {
    unlocked: total > 1 && done === total,
    done,
    total,
    mode: "and",
    requirements: [
      { label: { th: "ผ่านบทเรียนชุมชน (ขุดและแนะนำเพื่อน)", en: "Pass the Community lessons (Mining & Referral)" }, ...lessons },
      { label: { th: "อ่านบทความชุมชนของ Pioneer ที่ดี", en: "Read the Good Pioneer community article" }, done: read, total: 1 },
    ],
  }
}

function earnedBadges(progress: LearnProgress): Badge["id"][] {
  return BADGES.filter((badge) => badgeStatus(progress, badge.id).unlocked).map((badge) => badge.id)
}

function load(): LearnProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY
    const parsed = JSON.parse(raw) as Partial<LearnProgress>
    return {
      lessons: parsed.lessons ?? {},
      badges: parsed.badges ?? [],
      streak: parsed.streak ?? { count: 0, last: null },
      visitedCommunity: !!parsed.visitedCommunity,
      read: parsed.read ?? [],
    }
  } catch {
    return EMPTY
  }
}

export function useLearnProgress() {
  const [progress, setProgress] = useState<LearnProgress>(EMPTY)
  const progressRef = useRef<LearnProgress>(EMPTY)

  useEffect(() => {
    const stored = load()
    progressRef.current = stored
    setProgress(stored)
  }, [])

  const commit = useCallback((next: LearnProgress) => {
    progressRef.current = next
    setProgress(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Storage can be unavailable (private mode); progress then lasts for the session only.
    }
  }, [])

  const withBadges = useCallback((next: LearnProgress) => {
    const earned = earnedBadges(next)
    const newBadges = earned.filter((id) => !next.badges.includes(id))
    return {
      next: { ...next, badges: [...next.badges, ...newBadges] },
      newBadges: BADGES.filter((badge) => newBadges.includes(badge.id)),
    }
  }, [])

  const completeQuiz = useCallback(
    (lessonId: string, score: number, total: number) => {
      const current = progressRef.current
      const previous = current.lessons[lessonId]
      const today = dayKey(new Date())
      const passed = score >= PASS_SCORE
      let streak = current.streak
      if (passed && streak.last !== today) {
        streak = { count: streak.last === yesterdayKey() ? streak.count + 1 : 1, last: today }
      }
      const updated: LearnProgress = {
        ...current,
        streak,
        lessons: { ...current.lessons, [lessonId]: { best: Math.max(previous?.best ?? 0, score), total } },
      }
      const { next, newBadges } = withBadges(updated)
      commit(next)
      return { passed, newBadges }
    },
    [commit, withBadges],
  )

  const markRead = useCallback(
    (lessonId: string) => {
      const current = progressRef.current
      if (current.read.includes(lessonId)) return []
      const { next, newBadges } = withBadges({ ...current, read: [...current.read, lessonId] })
      commit(next)
      return newBadges
    },
    [commit, withBadges],
  )

  const visitCommunity = useCallback(() => {
    const current = progressRef.current
    if (current.visitedCommunity) return []
    const { next, newBadges } = withBadges({ ...current, visitedCommunity: true })
    commit(next)
    return newBadges
  }, [commit, withBadges])

  return { progress, completeQuiz, markRead, visitCommunity, categories: CATEGORIES }
}
