export const SOLANA_V22 = Object.freeze({
  network: 'mainnet-beta',
  rpcUrl: 'https://api.mainnet-beta.solana.com',
  walletName: 'Phantom',
  installUrl: 'https://phantom.app/',
  transactionsEnabled: false,
  balanceRefreshMs: 30_000,
  tokens: Object.freeze({
    SOL: Object.freeze({ symbol: 'SOL', native: true, decimals: 9 }),
    WILD: Object.freeze({
      symbol: '$WILD',
      name: 'WILDCARDS RADIO',
      mint: 'AAgb59GYnUjdMnqC8Kj2NgDv9SZE1Dtjmv4FN9Rnpump',
    }),
    USDC: Object.freeze({
      symbol: 'USDC',
      name: 'USD Coin',
      mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
    }),
  }),
});

