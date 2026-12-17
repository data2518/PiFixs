export interface PfxWalletState {
  balance: number;
  lockedBalance: number;
  history: Array<{
    id: string;
    type: 'reward' | 'transfer';
    amount: number;
    timestamp: number;
  }>;
}

export const defaultWalletState: PfxWalletState = {
  balance: 100,
  lockedBalance: 50,
  history: [],
};

export function claimCheckIn(
  state: PfxWalletState = defaultWalletState,
  reward = 1
): PfxWalletState {
  return {
    ...state,
    balance: state.balance + reward,
    history: [
      {
        id: `checkin-${Date.now()}`,
        type: 'reward',
        amount: reward,
        timestamp: Date.now(),
      },
      ...state.history,
    ],
  };
}
