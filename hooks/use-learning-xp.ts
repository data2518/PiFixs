"use client"

import { useCallback, useEffect, useState } from "react"
import { LESSONS } from "@/lib/learn-content"
import { isLessonPassed, useLearnProgress } from "@/hooks/use-learn-progress"

const STORAGE_KEY = "pifix_daily_checkin"

export const XP_PER_LESSON = 50
export const XP_PER_ARTICLE = 25
export const XP_PER_BADGE = 100
export const XP_PER_CHECKIN = 10

interface CheckInState {
  count: number
  last: string | null
}

function todayKey(): string {
  const date = new Date()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${date.getFullYear()}-${m}-${d}`
}

function loadCheckIn(): CheckInState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { count: 0, last: null }
    const parsed = JSON.parse(raw) as Partial<CheckInState>
    return {
      count: typeof parsed.count === "number" ? parsed.count : 0,
      last: typeof parsed.last === "string" ? parsed.last : null,
    }
  } catch {
    return { count: 0, last: null }
  }
}

export function useLearningXp() {
  const { progress } = useLearnProgress()
  const [checkIn, setCheckIn] = useState<CheckInState>({ count: 0, last: null })

  useEffect(() => {
    setCheckIn(loadCheckIn())
  }, [])

  const passedLessons = LESSONS.filter((lesson) => isLessonPassed(progress, lesson.id)).length
  const learnXp =
    passedLessons * XP_PER_LESSON + progress.read.length * XP_PER_ARTICLE + progress.badges.length * XP_PER_BADGE
  const total = learnXp + checkIn.count * XP_PER_CHECKIN
  const checkedInToday = checkIn.last === todayKey()

  const doCheckIn = useCallback(() => {
    setCheckIn((current) => {
      const today = todayKey()
      if (current.last === today) return current
      const next = { count: current.count + 1, last: today }
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // Storage can be unavailable (private mode); the check-in then lasts for the session only.
      }
      return next
    })
  }, [])

  return { total, checkedInToday, checkIn: doCheckIn }
}
