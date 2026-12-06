"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { MiningState } from "@/lib/mining"
import { ACTIVE_TEAM_COUNT } from "@/lib/mining"
import {
  EMPTY_LEDGER,
  MINING_RATE_PER_HOUR,
  SESSION_DURATION_MS,
  displayBalance,
  isMining,
  isSessionComplete,
  parseLedger,
  settleLedger,
  type MiningLedger,
} from "@/lib/mining-ledger"

const USER_ID_STORAGE_KEY = "pifix_user_id"
const CACHE_KEY = "pifix_mining_ledger_v5"
const SESSION_KEY = "pifix_mining_session_v1"
const PENDING_START_KEY = "pifix_mining_pending_start"
const SYNC_INTERVAL_MS = 30_000
const BACKOFF_MS = [5_000, 15_000, 30_000, 60_000]

export type MiningSyncStatus = "synced" | "reconnecting"

interface ServerLedger extends MiningLedger {
  serverNow: number
}

interface LocalSession {
  sessionId: string
  startTime: number
  endTime: number
  baseBalance: number
  rate: number
}

function getUserId(): string {
  if (typeof window === "undefined") return ""
  let id = window.localStorage.getItem(USER_ID_STORAGE_KEY)
  if (!id) {
    id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `pi-${Date.now()}-${Math.random().toString(16).slice(2)}`
    window.localStorage.setItem(USER_ID_STORAGE_KEY, id)
  }
  return id
}

// Local storage is what keeps the balance counting while the server is
// unreachable; whenever the server answers, its values replace these.
function readCache(): { ledger: MiningLedger; offset: number } | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { ledger?: unknown; offset?: unknown }
    const ledger = parseLedger(parsed.ledger)
    if (!ledger) return null
    return { ledger, offset: typeof parsed.offset === "number" ? parsed.offset : 0 }
  } catch {
    return null
  }
}

function writeCache(ledger: MiningLedger, offset: number) {
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify({ ledger, offset }))
  } catch {
    // Ignore storage failures.
  }
}

function readSession(): LocalSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const v = JSON.parse(raw) as Partial<LocalSession>
    const ok = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n)
    if (!ok(v.startTime) || !ok(v.baseBalance) || !ok(v.rate) || v.baseBalance < 0) return null
    return {
      sessionId: typeof v.sessionId === "string" ? v.sessionId : `s-${v.startTime}`,
      startTime: v.startTime,
      endTime: v.startTime + SESSION_DURATION_MS,
      baseBalance: v.baseBalance,
      rate: v.rate,
    }
  } catch {
    return null
  }
}

function writeSession(ledger: MiningLedger) {
  try {
    if (ledger.mineStart === null) {
      window.localStorage.removeItem(SESSION_KEY)
      return
    }
    const session: LocalSession = {
      sessionId: `s-${ledger.mineStart}`,
      startTime: ledger.mineStart,
      endTime: ledger.mineStart + SESSION_DURATION_MS,
      baseBalance: ledger.totalBalance,
      rate: MINING_RATE_PER_HOUR,
    }
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  } catch {
    // Ignore storage failures.
  }
}

function toMiningState(ledger: MiningLedger, now: number): MiningState {
  const active = isMining(ledger, now)
  return {
    active,
    startedAt: ledger.mineStart,
    endsAt: ledger.mineStart === null ? null : ledger.mineStart + SESSION_DURATION_MS,
    accumulatedBalance: displayBalance(ledger, now),
    lastUpdate: now,
    boostMultiplier: 1,
    activeTeamMembers: ACTIVE_TEAM_COUNT,
    rate: MINING_RATE_PER_HOUR,
    lastSettledAt: ledger.lastSettled,
  }
}

// Displayed balance is always baseBalance + rate x hours since startTime,
// derived from timestamps every second, so it stays correct across
// backgrounding, screen lock, refresh and server outages.
export function useMining(piAccessToken: string | null = null) {
  const tokenRef = useRef<string | null>(piAccessToken)
  tokenRef.current = piAccessToken
  const [ledger, setLedger] = useState<MiningLedger>(EMPTY_LEDGER)
  const [offset, setOffset] = useState(0) // serverNow - device clock
  const [now, setNow] = useState(() => Date.now())
  const [syncStatus, setSyncStatus] = useState<MiningSyncStatus>("synced")
  const userIdRef = useRef("")
  const startingRef = useRef(false)
  const activeRef = useRef(false)
  const failuresRef = useRef(0)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  // True from the moment the user taps Start until the server confirms it.
  const pendingStartRef = useRef(false)

  const setPending = useCallback((value: boolean) => {
    pendingStartRef.current = value
    try {
      if (value) window.localStorage.setItem(PENDING_START_KEY, "1")
      else window.localStorage.removeItem(PENDING_START_KEY)
    } catch {
      // Ignore storage failures.
    }
  }, [])

  const markSynced = useCallback(() => {
    failuresRef.current = 0
    setSyncStatus("synced")
  }, [])

  const markFailed = useCallback(() => {
    failuresRef.current += 1
    setSyncStatus("reconnecting")
  }, [])

  const apply = useCallback(
    (data: ServerLedger) => {
      const nextOffset = data.serverNow - Date.now()
      setOffset(nextOffset)
      // A stale read must not wipe a start the server hasn't confirmed yet.
      if (pendingStartRef.current && data.mineStart === null) return
      if (data.mineStart !== null) setPending(false)
      const next: MiningLedger = {
        totalBalance: data.totalBalance,
        mineStart: data.mineStart,
        lastSettled: data.lastSettled,
        sessionCount: data.sessionCount,
      }
      setLedger(next)
      setNow(Date.now() + nextOffset)
      writeCache(next, nextOffset)
      writeSession(next)
    },
    [setPending],
  )

  const postStart = useCallback(async () => {
    const res = await fetch("/api/mining", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(tokenRef.current ? { Authorization: `Bearer ${tokenRef.current}` } : {}),
      },
      body: JSON.stringify({ userId: userIdRef.current, action: "start" }),
    })
    if (!res.ok) throw new Error(`Mining server responded ${res.status}`)
    apply((await res.json()) as ServerLedger)
  }, [apply])

  // Never throws and never touches the balance on failure.
  const sync = useCallback(async (): Promise<boolean> => {
    if (!userIdRef.current) return true
    try {
      if (pendingStartRef.current) {
        await postStart()
      } else {
        const res = await fetch(`/api/mining?userId=${encodeURIComponent(userIdRef.current)}`, {
          cache: "no-store",
          headers: tokenRef.current ? { Authorization: `Bearer ${tokenRef.current}` } : undefined,
        })
        if (!res.ok) throw new Error(`Mining server responded ${res.status}`)
        apply((await res.json()) as ServerLedger)
      }
      markSynced()
      return true
    } catch (err) {
      console.error("[v0] Failed to sync mining state:", err)
      markFailed()
      return false
    }
  }, [apply, postStart, markSynced, markFailed])

  // 30s while healthy; 5s, 15s, 30s, 60s (then 60s) after consecutive failures.
  const scheduleSync = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    if (!activeRef.current) return
    const failures = failuresRef.current
    const delay = failures === 0 ? SYNC_INTERVAL_MS : BACKOFF_MS[Math.min(failures - 1, BACKOFF_MS.length - 1)]
    timerRef.current = setTimeout(async () => {
      await sync()
      scheduleSync()
    }, delay)
  }, [sync])

  useEffect(() => {
    activeRef.current = true
    userIdRef.current = getUserId()
    const cached = readCache()
    if (cached) {
      setLedger(cached.ledger)
      setOffset(cached.offset)
    } else {
      const session = readSession()
      if (session) {
        setLedger({ ...EMPTY_LEDGER, totalBalance: session.baseBalance, mineStart: session.startTime })
      }
    }
    try {
      pendingStartRef.current = window.localStorage.getItem(PENDING_START_KEY) === "1"
    } catch {
      pendingStartRef.current = false
    }
    void sync().finally(scheduleSync)
    return () => {
      activeRef.current = false
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [sync, scheduleSync])

  useEffect(() => {
    const tick = () => {
      const t = Date.now() + offset
      setNow(t)
      // Stop counting at 24:00:00: settle locally so the reward shows even offline.
      // The server settles the same session once, so this never double-credits.
      setLedger((prev) => {
        if (!isSessionComplete(prev, t)) return prev
        const settled = settleLedger(prev, t)
        writeCache(settled, offset)
        writeSession(settled)
        return settled
      })
    }
    const interval = setInterval(tick, 1000)
    const resync = () => {
      tick()
      void sync().finally(scheduleSync)
    }
    const onVisible = () => {
      if (document.visibilityState === "visible") resync()
    }
    document.addEventListener("visibilitychange", onVisible)
    window.addEventListener("focus", resync)
    window.addEventListener("pageshow", resync)
    window.addEventListener("online", resync)
    return () => {
      clearInterval(interval)
      document.removeEventListener("visibilitychange", onVisible)
      window.removeEventListener("focus", resync)
      window.removeEventListener("pageshow", resync)
      window.removeEventListener("online", resync)
    }
  }, [offset, sync, scheduleSync])

  // The Pi token arrives after the first sync; re-read so the Pi account's
  // record replaces the device-only one.
  useEffect(() => {
    if (!piAccessToken) return
    void sync().finally(scheduleSync)
  }, [piAccessToken, sync, scheduleSync])

  const start = useCallback(async () => {
    const estimatedServerNow = Date.now() + offset
    if (startingRef.current || isMining(ledger, estimatedServerNow)) return
    if (!userIdRef.current) userIdRef.current = getUserId()
    startingRef.current = true
    // Show the session immediately; the server's own timestamp replaces it on confirmation.
    const base = settleLedger(ledger, estimatedServerNow)
    const next: MiningLedger = { ...base, mineStart: estimatedServerNow }
    setPending(true)
    setLedger(next)
    setNow(estimatedServerNow)
    writeCache(next, offset)
    writeSession(next)
    try {
      await postStart()
      markSynced()
    } catch (err) {
      console.error("[v0] Failed to start mining:", err)
      markFailed()
      scheduleSync()
    } finally {
      startingRef.current = false
    }
  }, [ledger, offset, postStart, setPending, markSynced, markFailed, scheduleSync])

  return { state: toMiningState(ledger, now), now, start, syncStatus }
}
