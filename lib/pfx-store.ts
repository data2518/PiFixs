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
