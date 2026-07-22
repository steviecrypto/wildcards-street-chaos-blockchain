export const CAMPAIGN_LEVEL_COUNT_V23 = 5;

export const ACCESS_TIERS_V23 = Object.freeze({
  guest: Object.freeze({ id: 'guest', label: 'GUEST', maxLevels: 1 }),
  wallet: Object.freeze({ id: 'wallet', label: 'PHANTOM WALLET', maxLevels: 2 }),
  holder: Object.freeze({ id: 'holder', label: '$WILD HOLDER', maxLevels: CAMPAIGN_LEVEL_COUNT_V23 }),
});

export function resolveCampaignAccessV23({ connected = false, wildAtomic = '0', holderStatus = 'idle' } = {}) {
  if (!connected) return ACCESS_TIERS_V23.guest;
  if (holderStatus === 'ready' && BigInt(String(wildAtomic || '0')) > 0n) return ACCESS_TIERS_V23.holder;
  return ACCESS_TIERS_V23.wallet;
}

export function isStageAllowedV23(stageIndex, access) {
  return Number.isInteger(stageIndex) && stageIndex >= 0 && stageIndex < access.maxLevels;
}

export function clampStageForAccessV23(stageIndex, access) {
  return Math.max(0, Math.min(Number(stageIndex) || 0, access.maxLevels - 1));
}

export function accessMessageV23(access) {
  if (access.id === 'holder') return '$WILD HOLDER • ALL 5 LEVELS UNLOCKED';
  if (access.id === 'wallet') return 'PHANTOM WALLET • LEVELS 1–2 UNLOCKED';
  return 'GUEST • LEVEL 1 UNLOCKED';
}

