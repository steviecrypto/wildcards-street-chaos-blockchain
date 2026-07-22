import { describe, expect, it } from 'vitest';
import {
  accessMessageV23,
  clampStageForAccessV23,
  isStageAllowedV23,
  resolveCampaignAccessV23,
} from '../../src/config/accessPolicyV23.js';
import { sumWildAtomicV23 } from '../../src/solana/WalletAccessServiceV23.js';

describe('V23 campaign access', () => {
  it('allows guests only level one', () => {
    const access = resolveCampaignAccessV23();
    expect(access.maxLevels).toBe(1);
    expect(isStageAllowedV23(0, access)).toBe(true);
    expect(isStageAllowedV23(1, access)).toBe(false);
  });

  it('allows a connected non-holder through level two', () => {
    const access = resolveCampaignAccessV23({ connected: true, holderStatus: 'ready', wildAtomic: '0' });
    expect(access.maxLevels).toBe(2);
    expect(isStageAllowedV23(1, access)).toBe(true);
    expect(isStageAllowedV23(2, access)).toBe(false);
  });

  it('allows any positive WILD atomic balance through all five levels', () => {
    const access = resolveCampaignAccessV23({ connected: true, holderStatus: 'ready', wildAtomic: '1' });
    expect(access.maxLevels).toBe(5);
    expect(isStageAllowedV23(4, access)).toBe(true);
    expect(accessMessageV23(access)).toContain('ALL 5');
  });

  it('uses wallet access while holder verification is loading or unavailable', () => {
    expect(resolveCampaignAccessV23({ connected: true, holderStatus: 'loading' }).maxLevels).toBe(2);
    expect(resolveCampaignAccessV23({ connected: true, holderStatus: 'error' }).maxLevels).toBe(2);
  });

  it('sums every WILD token account in atomic units', () => {
    const account = (amount) => ({ account: { data: { parsed: { info: { tokenAmount: { amount } } } } } });
    expect(sumWildAtomicV23([account('1'), account('999999')])).toBe('1000000');
  });

  it('clamps direct stage links to the current access tier', () => {
    expect(clampStageForAccessV23(4, resolveCampaignAccessV23())).toBe(0);
    expect(clampStageForAccessV23(4, resolveCampaignAccessV23({ connected: true }))).toBe(1);
  });
});

