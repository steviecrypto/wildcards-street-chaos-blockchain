import { SOLANA_V22 } from './solanaV22.js';

export const WILD_TOKEN_V24 = Object.freeze({
  symbol: '$WILD',
  mint: SOLANA_V22.tokens.WILD.mint,
  explorerUrl: `https://solscan.io/token/${SOLANA_V22.tokens.WILD.mint}`,
  warning: 'VERIFY THE FULL ADDRESS BEFORE ACQUIRING $WILD',
});

export async function copyWildMintV24(clipboard = globalThis.navigator?.clipboard) {
  if (!clipboard?.writeText) return false;
  await clipboard.writeText(WILD_TOKEN_V24.mint);
  return true;
}

