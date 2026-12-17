export interface PfxWalletState {
  balance: number;
  lockedBalance: number;
  history: Array<{
    id: string;
    type: "reward" | "transfer";
    amount: number;
    timestamp: number;
  }>;
}

const PFX_STORAGE_KEY = "pifix_pfx_wallet_state";

export const defaultWalletState: PfxWalletState = {
  balance: 100,
  lockedBalance: 50,
  history: [],
};

export function getPfxWalletState(): PfxWalletState {
  if (typeof window === "undefined") return defaultWalletState;
  try {
    const raw = window.localStorage.getItem(PFX_STORAGE_KEY);
    if (!raw) return defaultWalletState;
    const parsed = JSON.parse(raw) as Partial<PfxWalletState>;
    return {
      balance:
        typeof parsed.balance === "number" && Number.isFinite(parsed.balance)
          ? parsed.balance
          : defaultWalletState.balance,
      lockedBalance:
        typeof parsed.lockedBalance === "number" && Number.isFinite(parsed.lockedBalance)
          ? parsed.lockedBalance
          : defaultWalletState.lockedBalance,
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch {
    return defaultWalletState;
  }
}

export function getPfxBalance(): number {
  return getPfxWalletState().balance;
}

export function savePfxWalletState(state: PfxWalletState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PFX_STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new Event("pfx-balance-updated"));
  } catch {
    // ข้ามกรณี localStorage เต็มหรือถูกปิดใช้งาน
  }
}

export function claimCheckIn(
  state?: PfxWalletState,
  reward = 1
): PfxWalletState {
  const currentState = state ?? getPfxWalletState();
  const nextState: PfxWalletState = {
    ...currentState,
    balance: currentState.balance + reward,
    history: [
      {
        id: `checkin-${Date.now()}`,
        type: "reward",
        amount: reward,
        timestamp: Date.now(),
      },
      ...currentState.history,
    ],
  };

  savePfxWalletState(nextState);
  return nextState;
}
