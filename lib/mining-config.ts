export interface MiningConfig {
  baseRatePerHour: number;
  halvingThreshold: number;
  active: boolean;
}

export const defaultMiningConfig: MiningConfig = {
  baseRatePerHour: 0.25,
  halvingThreshold: 1000,
  active: true,
};

export const MINING_COOLDOWN_MINUTES = 1440; // 24 ชั่วโมง
export const MINING_TEST_USERNAME = "";
