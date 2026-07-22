import { describe, expect, it, vi } from 'vitest';
import { SOLANA_V22 } from '../../src/config/solanaV22.js';
import {
  formatAtomicAmountV22,
  formatWalletBalancesV22,
  isSolanaPublicKeyV22,
  readBalancesFromRpcV22,
  sumParsedTokenAccountsV22,
} from '../../src/solana/SolanaBalanceServiceV22.js';

describe('V22 Solana read-only balances', () => {
  it('uses the supplied WILD mint and Circle mainnet USDC mint', () => {
    expect(SOLANA_V22.tokens.WILD.mint).toBe('AAgb59GYnUjdMnqC8Kj2NgDv9SZE1Dtjmv4FN9Rnpump');
    expect(SOLANA_V22.tokens.USDC.mint).toBe('EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v');
    expect(SOLANA_V22.transactionsEnabled).toBe(false);
  });

  it('validates Solana-style public keys', () => {
    expect(isSolanaPublicKeyV22(SOLANA_V22.tokens.WILD.mint)).toBe(true);
    expect(isSolanaPublicKeyV22('not a wallet')).toBe(false);
  });

  it('formats atomic values without floating-point errors', () => {
    expect(formatAtomicAmountV22('1234567890', 9)).toBe('1.2345');
    expect(formatAtomicAmountV22('2500000', 6)).toBe('2.5');
  });

  it('sums multiple token accounts', () => {
    const account = (amount) => ({ account: { data: { parsed: { info: { tokenAmount: { amount, decimals: 6 } } } } } });
    expect(sumParsedTokenAccountsV22([account('1000000'), account('2500000')])).toBe('3.5');
  });

  it('reads SOL, WILD and USDC using read-only RPC methods', async () => {
    const fetchImpl = vi.fn(async (_url, request) => {
      const body = JSON.parse(request.body);
      const result = body.method === 'getBalance'
        ? { value: 2_500_000_000 }
        : { value: [{ account: { data: { parsed: { info: { tokenAmount: {
          amount: body.params[1].mint === SOLANA_V22.tokens.WILD.mint ? '42000000' : '7250000',
          decimals: 6,
        } } } } } }] };
      return { ok: true, json: async () => ({ jsonrpc: '2.0', result }) };
    });
    const balances = await readBalancesFromRpcV22(SOLANA_V22.tokens.WILD.mint, { fetchImpl });
    expect(balances).toEqual({ sol: '2.5', wild: '42', usdc: '7.25' });
    expect(fetchImpl).toHaveBeenCalledTimes(3);
    expect(fetchImpl.mock.calls.map(([, request]) => JSON.parse(request.body).method)).toEqual([
      'getBalance', 'getTokenAccountsByOwner', 'getTokenAccountsByOwner',
    ]);
  });

  it('never blocks guests or gameplay when balance lookup fails', () => {
    expect(formatWalletBalancesV22({ connected: false })).toContain('GUEST MODE');
    expect(formatWalletBalancesV22({ connected: true, status: 'error' })).toContain('GAMEPLAY UNAFFECTED');
  });
});

