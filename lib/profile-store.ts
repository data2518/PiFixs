"use client"

import { useSyncExternalStore } from "react"

export type ExperienceLevel = "beginner" | "advanced"

export interface PointEntry {
  id: string
  ts: number
  points: number
  reason: { th: string; en: string }
}

export interface ProfileStats {
  points: number
  messages: number
  level: ExperienceLevel
  levelChosen: boolean
  entries: PointEntry[]
  awarded: string[]
}

export const QUIZ_POINTS = 10
export const PERFECT_POINTS = 5
export const BADGE_POINTS = 20

const STORAGE_KEY = "pifix_profile_stats"
const MAX_ENTRIES = 200

const EMPTY: ProfileStats = {
  points: 0,
  messages: 0,
  level: "beginner",
  levelChosen: false,
  entries: [],
  awarded: [],
}

let state: ProfileStats = EMPTY
let loaded = false
const listeners = new Set<() => void>()

function read(): ProfileStats {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY
    const parsed = JSON.parse(raw) as Partial<ProfileStats>
    return {
      points: Number(parsed.points) || 0,
      messages: Number(parsed.messages) || 0,
      level: parsed.level === "advanced" ? "advanced" : "beginner",
      levelChosen: !!parsed.levelChosen,
      entries: Array.isArray(parsed.entries) ? parsed.entries : [],
      awarded: Array.isArray(parsed.awarded) ? parsed.awarded : [],
    }
  } catch {
    return EMPTY
  }
}

function ensureLoaded() {
  if (loaded || typeof window === "undefined") return
  loaded = true
  state = read()
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return
    state = read()
    listeners.forEach((listener) => listener())
  })
}

function commit(next: ProfileStats) {
  state = next
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Storage can be unavailable (private mode); stats then last for the session only.
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  ensureLoaded()
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot() {
  ensureLoaded()
  return state
}

function getServerSnapshot() {
  return EMPTY
}

export function useProfileStats(): ProfileStats {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

export function setLevel(level: ExperienceLevel) {
  ensureLoaded()
  commit({ ...state, level, levelChosen: true })
}

// Used when a saved server profile loads: it must never override a choice made on this device.
export function applyServerLevel(level: ExperienceLevel) {
  ensureLoaded()
  if (state.levelChosen) return
  commit({ ...state, level })
}

export function addMessage() {
  ensureLoaded()
  commit({ ...state, messages: state.messages + 1 })
}

// Awards points only the first time `key` is seen. Returns the points actually granted.
function awardOnce(
  current: ProfileStats,
  key: string,
  points: number,
  reason: PointEntry["reason"],
): ProfileStats | null {
  if (current.awarded.includes(key)) return null
  const entry: PointEntry = {
    id: `${key}-${Date.now()}`,
    ts: Date.now(),
    points,
    reason,
  }
  return {
    ...current,
    points: current.points + points,
    awarded: [...current.awarded, key],
    entries: [entry, ...current.entries].slice(0, MAX_ENTRIES),
  }
}

export function awardQuiz(
  lessonId: string,
  title: { th: string; en: string },
  score: number,
  total: number,
  passScore: number,
): number {
  ensureLoaded()
  if (score < passScore) return 0
  let gained = 0
  let next = state

  const passed = awardOnce(next, `lesson:${lessonId}`, QUIZ_POINTS, {
    th: `ผ่านแบบทดสอบ: ${title.th}`,
    en: `Passed quiz: ${title.en}`,
  })
  if (passed) {
    next = passed
    gained += QUIZ_POINTS
  }

  if (score >= total) {
    const perfect = awardOnce(next, `perfect:${lessonId}`, PERFECT_POINTS, {
      th: `คะแนนเต็ม: ${title.th}`,
      en: `Perfect score: ${title.en}`,
    })
    if (perfect) {
      next = perfect
      gained += PERFECT_POINTS
    }
  }

  if (gained > 0) commit(next)
  return gained
}

export function awardBadge(badgeId: string, name: { th: string; en: string }): number {
  ensureLoaded()
  const next = awardOnce(state, `badge:${badgeId}`, BADGE_POINTS, {
    th: `ปลดล็อกเหรียญตรา: ${name.th}`,
    en: `Badge unlocked: ${name.en}`,
  })
  if (!next) return 0
  commit(next)
  return BADGE_POINTS
}

// Clears points, message count and award history. The chosen level is kept.
export function resetStats() {
  ensureLoaded()
  commit({ ...EMPTY, level: state.level, levelChosen: state.levelChosen })
}
