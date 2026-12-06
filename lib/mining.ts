// Pure, SSR-safe mining simulation logic for the "Mine Pi" screen.
// No storage access happens here — see hooks/use-mining.ts for persistence.
//
// Accrual model: the balance is a running total. Every settle adds
// (now - lastUpdate) * rate / 3_600_000 and moves lastUpdate to now. Rate
// changes (boost, team) always settle first, so past earnings never change.

export interface ReferralMember {
  id: string
  name: string
  initials: string
  active: boolean
}

export interface MiningState {
  active: boolean
  startedAt: number | null // startTime: epoch ms when the current session started
  endsAt: number | null // startTime + 24h
  accumulatedBalance: number // balance as of `lastUpdate`
  lastUpdate: number // epoch ms matching `accumulatedBalance`
  boostMultiplier: number // 1, or 2 after boost for the rest of the session
  activeTeamMembers: number
  rate: number // effective π/hour, persisted so offline time accrues at it
  lastSettledAt?: number | null // end time of the last finished session; identifies it for claiming
}

export const BASE_MINING_RATE = 3.1459 // π/hour
export const BOOST_MULTIPLIER = 2
export const TEAM_BONUS_PER_MEMBER = 0
export const SESSION_DURATION_MS = 24 * 60 * 60 * 1000 // 24 hours
export const MS_PER_HOUR = 3_600_000

export const REFERRAL_TEAM: ReferralMember[] = [
  { id: "r1", name: "Somchai", initials: "SC", active: true },
  { id: "r2", name: "Arisa", initials: "AR", active: true },
  { id: "r3", name: "Kittipong", initials: "KP", active: false },
]

export const ACTIVE_TEAM_COUNT = REFERRAL_TEAM.filter((m) => m.active).length

export function computeEffectiveRate(boostMultiplier: number, activeTeamMembers: number): number {
  return BASE_MINING_RATE * boostMultiplier * (1 + TEAM_BONUS_PER_MEMBER * activeTeamMembers)
}

export function createInitialMiningState(now: number): MiningState {
  return {
    active: false,
    startedAt: null,
    endsAt: null,
    accumulatedBalance: 0,
    lastUpdate: now,
    boostMultiplier: 1,
    activeTeamMembers: ACTIVE_TEAM_COUNT,
    rate: computeEffectiveRate(1, ACTIVE_TEAM_COUNT),
  }
}

// Adds pending accrual up to `now` (capped at session end) at the stored
// rate. Safe to call repeatedly, and on load for offline earnings.
export function settleMiningState(state: MiningState, now: number): MiningState {
  if (!state.active || state.endsAt === null) return state

  const settleAt = Math.min(now, state.endsAt)
  const elapsedMs = Math.max(0, settleAt - state.lastUpdate)
  const accumulatedBalance = state.accumulatedBalance + (elapsedMs * state.rate) / MS_PER_HOUR
  const lastUpdate = Math.max(state.lastUpdate, settleAt)

  if (now >= state.endsAt) {
    return {
      ...state,
      active: false,
      accumulatedBalance,
      lastUpdate,
      boostMultiplier: 1,
      rate: computeEffectiveRate(1, state.activeTeamMembers),
    }
  }

  return { ...state, accumulatedBalance, lastUpdate }
}

export function startMiningSession(state: MiningState, now: number): MiningState {
  if (state.active) return settleMiningState(state, now)
  return {
    ...state,
    active: true,
    startedAt: now,
    endsAt: now + SESSION_DURATION_MS,
    lastUpdate: now,
    boostMultiplier: 1,
    rate: computeEffectiveRate(1, state.activeTeamMembers),
  }
}

export function activateBoost(state: MiningState, now: number): MiningState {
  const settled = settleMiningState(state, now)
  if (!settled.active || settled.boostMultiplier === BOOST_MULTIPLIER) return settled
  return {
    ...settled,
    boostMultiplier: BOOST_MULTIPLIER,
    rate: computeEffectiveRate(BOOST_MULTIPLIER, settled.activeTeamMembers),
  }
}

export function setActiveTeamMembers(state: MiningState, now: number, count: number): MiningState {
  const settled = settleMiningState(state, now)
  if (settled.activeTeamMembers === count) return settled
  return {
    ...settled,
    activeTeamMembers: count,
    rate: computeEffectiveRate(settled.boostMultiplier, count),
  }
}

export function getEffectiveRate(state: MiningState, now: number): number {
  if (!state.active || state.endsAt === null || now >= state.endsAt) return 0
  return state.rate
}

// Shape written to storage. `updatedAt` is the clock time `balance` was
// computed for, so offline earnings are (min(now, endTime) - updatedAt) * rate.
export interface PersistedMiningSession {
  startTime: number | null
  endTime: number | null
  balance: number
  ratePerHour: number
  isMining: boolean
  updatedAt: number
}

export function toPersistedSession(state: MiningState): PersistedMiningSession {
  return {
    startTime: state.startedAt,
    endTime: state.endsAt,
    balance: state.accumulatedBalance,
    ratePerHour: state.rate,
    isMining: state.active,
    updatedAt: state.lastUpdate,
  }
}

export function fromPersistedSession(value: unknown): MiningState | null {
  if (!value || typeof value !== "object") return null
  const s = value as Record<string, unknown>
  const isTime = (v: unknown): v is number | null => v === null || (typeof v === "number" && Number.isFinite(v))
  if (
    typeof s.isMining !== "boolean" ||
    typeof s.balance !== "number" ||
    !Number.isFinite(s.balance) ||
    typeof s.ratePerHour !== "number" ||
    !Number.isFinite(s.ratePerHour) ||
    typeof s.updatedAt !== "number" ||
    !isTime(s.startTime) ||
    !isTime(s.endTime)
  ) {
    return null
  }
  if (s.isMining && (s.startTime === null || s.endTime === null)) return null
  return {
    active: s.isMining,
    startedAt: s.startTime,
    endsAt: s.endTime,
    accumulatedBalance: Math.max(0, s.balance),
    lastUpdate: s.updatedAt,
    boostMultiplier: 1,
    activeTeamMembers: ACTIVE_TEAM_COUNT,
    rate: s.ratePerHour,
  }
}

export function isValidMiningState(value: unknown): value is MiningState {
  if (!value || typeof value !== "object") return false
  const s = value as Record<string, unknown>
  return (
    typeof s.active === "boolean" &&
    typeof s.accumulatedBalance === "number" &&
    typeof s.lastUpdate === "number" &&
    typeof s.boostMultiplier === "number" &&
    typeof s.activeTeamMembers === "number" &&
    typeof s.rate === "number" &&
    (s.startedAt === null || typeof s.startedAt === "number") &&
    (s.endsAt === null || typeof s.endsAt === "number")
  )
}
