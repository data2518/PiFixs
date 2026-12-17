export const MS_PER_HOUR = 60 * 60 * 1000;
export const SESSION_DURATION_MS = 24 * MS_PER_HOUR;
export const MINING_RATE_PER_HOUR = 0.25;
export const CYCLE_REWARD = MINING_RATE_PER_HOUR * 24;

export interface MiningLedger {
  balance: number;
  sessionStartMs: number | null;
  lastSettledMs: number | null;
}

export const EMPTY_LEDGER: MiningLedger = {
  balance: 0,
  sessionStartMs: null,
  lastSettledMs: null,
};

export function parseLedger(raw: string | null | undefined): MiningLedger {
  if (!raw) return EMPTY_LEDGER;
  try {
    const parsed = JSON.parse(raw);
    return {
      balance: typeof parsed.balance === 'number' ? parsed.balance : 0,
      sessionStartMs: typeof parsed.sessionStartMs === 'number' ? parsed.sessionStartMs : null,
      lastSettledMs: typeof parsed.lastSettledMs === 'number' ? parsed.lastSettledMs : null,
    };
  } catch {
    return EMPTY_LEDGER;
  }
}

export function isMining(ledger: MiningLedger, now = Date.now()): boolean {
  return (
    ledger.sessionStartMs !== null &&
    now - ledger.sessionStartMs < SESSION_DURATION_MS
  );
}

export function isSessionComplete(ledger: MiningLedger, now = Date.now()): boolean {
  return (
    ledger.sessionStartMs !== null &&
    now - ledger.sessionStartMs >= SESSION_DURATION_MS
  );
}

export function remainingMs(ledger: MiningLedger, now = Date.now()): number {
  if (ledger.sessionStartMs === null) return 0;
  return Math.max(0, SESSION_DURATION_MS - (now - ledger.sessionStartMs));
}

export function startLedger(ledger: MiningLedger, now = Date.now()): MiningLedger {
  const settled = settleLedger(ledger, now);
  return {
    ...settled,
    sessionStartMs: now,
    lastSettledMs: now,
  };
}

export function settleLedger(ledger: MiningLedger, now = Date.now()): MiningLedger {
  if (ledger.sessionStartMs === null) return ledger;
  const endMs = Math.min(now, ledger.sessionStartMs + SESSION_DURATION_MS);
  const fromMs = ledger.lastSettledMs ?? ledger.sessionStartMs;
  const elapsedMs = Math.max(0, endMs - fromMs);
  const earned = (elapsedMs / MS_PER_HOUR) * MINING_RATE_PER_HOUR;
  const finished = now >= ledger.sessionStartMs + SESSION_DURATION_MS;

  return {
    balance: ledger.balance + earned,
    sessionStartMs: finished ? null : ledger.sessionStartMs,
    lastSettledMs: endMs,
  };
}

export function displayBalance(ledger: MiningLedger, now = Date.now()): number {
  return settleLedger(ledger, now).balance;
}
