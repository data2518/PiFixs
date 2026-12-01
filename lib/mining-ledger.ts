// Pure ledger rules for Pi mining. Shared by the API route (authoritative,
// server time) and the client (display only). No storage or clock access.
//
// totalBalance  permanent total; only ever increased by settling a finished session
// mineStart     epoch ms the active session started, or null when idle
// lastSettled   epoch ms the last settled session ended (mineStart + 24h), or null
// sessionCount  completed sessions
//
// Coins are never stored per session: they are always derived from time mined
// (hours * 3.1459), so no separate counter can drift from the clock.

export const MINING_RATE_PER_HOUR = 3.1459
export const MS_PER_HOUR = 3_600_000
export const SESSION_DURATION_MS = 24 * MS_PER_HOUR
export const CYCLE_REWARD = 75.5016 // 24h * 3.1459

export interface MiningLedger {
  totalBalance: number
  mineStart: number | null
  lastSettled: number | null
  sessionCount: number
}

export const EMPTY_LEDGER: MiningLedger = {
  totalBalance: 0,
  mineStart: null,
  lastSettled: null,
  sessionCount: 0,
}

const round6 = (n: number) => Math.round(n * 1e6) / 1e6

export function isSessionComplete(ledger: MiningLedger, now: number): boolean {
  return ledger.mineStart !== null && now - ledger.mineStart >= SESSION_DURATION_MS
}

// Settles one completed session: adds the reward, records lastSettled, clears
// mineStart, counts it. Idempotent: a second call finds mineStart null and
// changes nothing, so a session can only ever be credited once.
export function settleLedger(ledger: MiningLedger, now: number): MiningLedger {
  if (ledger.mineStart === null || !isSessionComplete(ledger, now)) return ledger
  return {
    totalBalance: round6(ledger.totalBalance + CYCLE_REWARD),
    mineStart: null,
    lastSettled: ledger.mineStart + SESSION_DURATION_MS,
    sessionCount: ledger.sessionCount + 1,
  }
}

// Starting never touches totalBalance. Ignored while a session is running.
export function startLedger(ledger: MiningLedger, now: number): MiningLedger {
  const settled = settleLedger(ledger, now)
  if (settled.mineStart !== null) return settled
  return { ...settled, mineStart: now }
}

// totalBalance + min(elapsed, 24h) * rate. Equals the settled balance at 24h,
// so the number never jumps down when a session settles.
export function displayBalance(ledger: MiningLedger, now: number): number {
  if (ledger.mineStart === null) return ledger.totalBalance
  const elapsed = Math.min(Math.max(0, now - ledger.mineStart), SESSION_DURATION_MS)
  return ledger.totalBalance + (elapsed / MS_PER_HOUR) * MINING_RATE_PER_HOUR
}

export function remainingMs(ledger: MiningLedger, now: number): number {
  if (ledger.mineStart === null) return SESSION_DURATION_MS
  return Math.max(0, SESSION_DURATION_MS - (now - ledger.mineStart))
}

export function isMining(ledger: MiningLedger, now: number): boolean {
  return ledger.mineStart !== null && !isSessionComplete(ledger, now)
}

export function parseLedger(value: unknown): MiningLedger | null {
  if (!value || typeof value !== "object") return null
  const v = value as Record<string, unknown>
  const num = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x)
  if (!num(v.totalBalance) || v.totalBalance < 0) return null
  if (!num(v.sessionCount) || v.sessionCount < 0) return null
  if (v.mineStart !== null && !num(v.mineStart)) return null
  if (v.lastSettled !== null && !num(v.lastSettled)) return null
  return {
    totalBalance: v.totalBalance,
    mineStart: v.mineStart as number | null,
    lastSettled: v.lastSettled as number | null,
    sessionCount: v.sessionCount,
  }
}
