import { describe, expect, it, vi } from 'vitest';
import { WILD_TOKEN_V24, copyWildMintV24 } from '../../src/config/wildTokenV24.js';

describe('V24 visible WILD token address', () => {
  it('shows the complete supplied mint and verified Solscan destination', () => {
    expect(WILD_TOKEN_V24.mint).toBe('AAgb59GYnUjdMnqC8Kj2NgDv9SZE1Dtjmv4FN9Rnpump');
    expect(WILD_TOKEN_V24.explorerUrl).toBe(`https://solscan.io/token/${WILD_TOKEN_V24.mint}`);
    expect(WILD_TOKEN_V24.warning).toContain('VERIFY THE FULL ADDRESS');
  });

  it('copies the full address rather than a shortened display value', async () => {
    const clipboard = { writeText: vi.fn().mockResolvedValue(undefined) };
    await expect(copyWildMintV24(clipboard)).resolves.toBe(true);
    expect(clipboard.writeText).toHaveBeenCalledWith(WILD_TOKEN_V24.mint);
  });

  it('fails safely when clipboard access is unavailable', async () => {
    await expect(copyWildMintV24(null)).resolves.toBe(false);
  });
});

