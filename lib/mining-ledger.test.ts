import { describe, expect, it } from "vitest"
import {
  CYCLE_REWARD,
  EMPTY_LEDGER,
  MS_PER_HOUR,
  SESSION_DURATION_MS,
  displayBalance,
  isMining,
  remainingMs,
  settleLedger,
  startLedger,
  type MiningLedger,
} from "./mining-ledger"

const T0 = 1_700_000_000_000
const withBalance = (totalBalance: number, sessionCount = 0): MiningLedger => ({
  ...EMPTY_LEDGER,
  totalBalance,
  sessionCount,
})

describe("mining ledger", () => {
  it("coins equal hours mined x 3.1459", () => {
    const ledger = startLedger(EMPTY_LEDGER, T0)
    expect(displayBalance(ledger, T0 + MS_PER_HOUR)).toBeCloseTo(3.1459, 6)
    expect(displayBalance(ledger, T0 + 10.5 * MS_PER_HOUR)).toBeCloseTo(10.5 * 3.1459, 6)
  })

  it("remaining time is derived from timestamps", () => {
    const ledger = startLedger(EMPTY_LEDGER, T0)
    expect(remainingMs(ledger, T0)).toBe(SESSION_DURATION_MS)
    expect(remainingMs(ledger, T0 + 5 * MS_PER_HOUR)).toBe(19 * MS_PER_HOUR)
    expect(remainingMs(ledger, T0 + SESSION_DURATION_MS + 1)).toBe(0)
  })

  it("settles at 24h: adds 75.5016, records lastSettled, clears mineStart, counts it", () => {
    const settled = settleLedger(startLedger(EMPTY_LEDGER, T0), T0 + SESSION_DURATION_MS)
    expect(settled).toEqual({
      totalBalance: CYCLE_REWARD,
      mineStart: null,
      lastSettled: T0 + SESSION_DURATION_MS,
      sessionCount: 1,
    })
    expect(CYCLE_REWARD).toBeCloseTo(75.5016, 4)
  })

  it("reopen mid-session continues from timestamps and does not settle", () => {
    const running = startLedger(withBalance(20, 1), T0)
    const reopenAt = T0 + 6 * MS_PER_HOUR
    expect(settleLedger(running, reopenAt)).toBe(running)
    expect(displayBalance(running, reopenAt)).toBeCloseTo(20 + 6 * 3.1459, 6)
    expect(isMining(running, reopenAt)).toBe(true)
  })

  it("reopen after 24h+ settles exactly one session and keeps the balance", () => {
    const running = startLedger(withBalance(10, 2), T0)
    const reopenAt = T0 + 5 * SESSION_DURATION_MS
    const settled = settleLedger(running, reopenAt)
    expect(settled.totalBalance).toBeCloseTo(10 + CYCLE_REWARD, 6)
    expect(settled.sessionCount).toBe(3)
    expect(settled.mineStart).toBeNull()
    expect(settled.lastSettled).toBe(T0 + SESSION_DURATION_MS)
    expect(displayBalance(settled, reopenAt)).toBeCloseTo(10 + CYCLE_REWARD, 6)
  })

  it("never double-counts a session", () => {
    const once = settleLedger(startLedger(EMPTY_LEDGER, T0), T0 + SESSION_DURATION_MS)
    expect(settleLedger(once, T0 + SESSION_DURATION_MS + 5)).toBe(once)
    expect(settleLedger(once, T0 + 10 * SESSION_DURATION_MS)).toBe(once)
  })

  it("start adds to the existing balance and never resets it", () => {
    const first = settleLedger(startLedger(EMPTY_LEDGER, T0), T0 + SESSION_DURATION_MS)
    const restartAt = T0 + SESSION_DURATION_MS + 1000
    const second = startLedger(first, restartAt)
    expect(second.totalBalance).toBe(first.totalBalance)
    expect(second.sessionCount).toBe(1)
    expect(second.mineStart).toBe(restartAt)
    expect(displayBalance(second, restartAt)).toBeCloseTo(CYCLE_REWARD, 6)
    const done = settleLedger(second, restartAt + SESSION_DURATION_MS)
    expect(done.totalBalance).toBeCloseTo(2 * CYCLE_REWARD, 6)
    expect(done.sessionCount).toBe(2)
  })

  it("start after a stale finished session settles it first, then begins a new one", () => {
    const stale = startLedger(EMPTY_LEDGER, T0)
    const tapAt = T0 + 3 * SESSION_DURATION_MS
    const next = startLedger(stale, tapAt)
    expect(next.totalBalance).toBeCloseTo(CYCLE_REWARD, 6)
    expect(next.sessionCount).toBe(1)
    expect(next.mineStart).toBe(tapAt)
  })

  it("start is ignored while mining", () => {
    const running = startLedger(EMPTY_LEDGER, T0)
    const again = startLedger(running, T0 + 1000)
    expect(again.mineStart).toBe(T0)
    expect(isMining(again, T0 + 1000)).toBe(true)
  })
})
