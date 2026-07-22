import { SOLANA_V22 } from '../config/solanaV22.js';

const EMPTY_BALANCES = Object.freeze({ sol: '0', wild: '0', usdc: '0' });
const BASE58_PUBLIC_KEY = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

export function isSolanaPublicKeyV22(value) {
  return typeof value === 'string' && BASE58_PUBLIC_KEY.test(value);
}

export function formatAtomicAmountV22(amount, decimals, maxFractionDigits = 4) {
  const safeDecimals = Math.max(0, Number(decimals) || 0);
  const atomic = BigInt(String(amount || '0'));
  if (safeDecimals === 0) return atomic.toString();
  const divisor = 10n ** BigInt(safeDecimals);
  const whole = atomic / divisor;
  const fraction = (atomic % divisor).toString().padStart(safeDecimals, '0')
    .slice(0, Math.max(0, maxFractionDigits)).replace(/0+$/, '');
  return fraction ? `${whole}.${fraction}` : whole.toString();
}

export function sumParsedTokenAccountsV22(accounts = []) {
  let amount = 0n;
  let decimals = 0;
  for (const entry of accounts) {
    const tokenAmount = entry?.account?.data?.parsed?.info?.tokenAmount;
    if (!tokenAmount) continue;
    amount += BigInt(tokenAmount.amount || '0');
    decimals = Number(tokenAmount.decimals) || 0;
  }
  return formatAtomicAmountV22(amount, decimals);
}

export function formatWalletBalancesV22(snapshot) {
  if (!snapshot?.connected) return 'GUEST MODE • WALLET NOT REQUIRED';
  if (snapshot.status === 'loading') return 'READING SOL • $WILD • USDC BALANCES…';
  if (snapshot.status === 'error') return 'BALANCES TEMPORARILY UNAVAILABLE • GAMEPLAY UNAFFECTED';
  return `SOL ${snapshot.balances.sol}  •  $WILD ${snapshot.balances.wild}  •  USDC ${snapshot.balances.usdc}`;
}

async function rpcCallV22(fetchImpl, rpcUrl, method, params) {
  const response = await fetchImpl(rpcUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: method, method, params }),
  });
  if (!response.ok) throw new Error(`Solana RPC HTTP ${response.status}`);
  const payload = await response.json();
  if (payload.error) throw new Error(payload.error.message || 'Solana RPC error');
  return payload.result;
}

export async function readBalancesFromRpcV22(owner, {
  fetchImpl = globalThis.fetch,
  rpcUrl = SOLANA_V22.rpcUrl,
} = {}) {
  if (!isSolanaPublicKeyV22(owner)) throw new Error('Invalid Solana owner address');
  const tokenParams = (mint) => [
    owner,
    { mint },
    { encoding: 'jsonParsed', commitment: 'confirmed' },
  ];
  const [solResult, wildResult, usdcResult] = await Promise.all([
    rpcCallV22(fetchImpl, rpcUrl, 'getBalance', [owner, { commitment: 'confirmed' }]),
    rpcCallV22(fetchImpl, rpcUrl, 'getTokenAccountsByOwner', tokenParams(SOLANA_V22.tokens.WILD.mint)),
    rpcCallV22(fetchImpl, rpcUrl, 'getTokenAccountsByOwner', tokenParams(SOLANA_V22.tokens.USDC.mint)),
  ]);
  return {
    sol: formatAtomicAmountV22(solResult?.value || 0, 9),
    wild: sumParsedTokenAccountsV22(wildResult?.value),
    usdc: sumParsedTokenAccountsV22(usdcResult?.value),
  };
}

async function readBalancesV22(owner, options = {}) {
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  if (!options.skipApi && typeof window !== 'undefined') {
    try {
      const response = await fetchImpl(`/api/solana-balances-v22?owner=${encodeURIComponent(owner)}`);
      const type = response.headers?.get?.('content-type') || '';
      if (response.ok && type.includes('application/json')) {
        const payload = await response.json();
        if (payload?.ok && payload?.balances) return payload.balances;
      }
    } catch { /* local Vite uses direct public RPC fallback */ }
  }
  return readBalancesFromRpcV22(owner, options);
}

export class SolanaBalanceServiceV22 {
  constructor(options = {}) {
    this.options = options;
    this.owner = null;
    this.connected = false;
    this.status = 'idle';
    this.balances = EMPTY_BALANCES;
    this.error = null;
    this.listeners = new Set();
    this.walletUnsubscribe = null;
    this.refreshTimer = null;
    this.requestNumber = 0;
  }

  start(walletSession) {
    this.stop();
    this.walletUnsubscribe = walletSession.subscribe((wallet) => {
      if (!wallet.connected || !wallet.address) {
        this.reset();
        return;
      }
      if (wallet.address !== this.owner) {
        this.owner = wallet.address;
        this.connected = true;
        this.refresh();
      }
    });
    this.refreshTimer = globalThis.setInterval?.(() => {
      if (this.connected && this.owner) this.refresh();
    }, SOLANA_V22.balanceRefreshMs);
    return this;
  }

  stop() {
    this.walletUnsubscribe?.();
    this.walletUnsubscribe = null;
    if (this.refreshTimer) globalThis.clearInterval?.(this.refreshTimer);
    this.refreshTimer = null;
  }

  reset() {
    this.requestNumber += 1;
    this.owner = null;
    this.connected = false;
    this.status = 'idle';
    this.balances = EMPTY_BALANCES;
    this.error = null;
    this.notify();
  }

  async refresh() {
    if (!this.connected || !this.owner) return this.snapshot();
    const request = ++this.requestNumber;
    const owner = this.owner;
    this.status = 'loading';
    this.error = null;
    this.notify();
    try {
      const balances = await readBalancesV22(owner, this.options);
      if (request !== this.requestNumber || owner !== this.owner) return this.snapshot();
      this.balances = Object.freeze({ ...balances });
      this.status = 'ready';
    } catch (error) {
      if (request !== this.requestNumber || owner !== this.owner) return this.snapshot();
      this.status = 'error';
      this.error = error?.message || 'Balance lookup failed';
    }
    this.notify();
    return this.snapshot();
  }

  snapshot() {
    return Object.freeze({
      owner: this.owner,
      connected: this.connected,
      status: this.status,
      balances: this.balances,
      error: this.error,
      transactionsEnabled: SOLANA_V22.transactionsEnabled,
    });
  }

  subscribe(listener) {
    this.listeners.add(listener);
    listener(this.snapshot());
    return () => this.listeners.delete(listener);
  }

  notify() {
    const snapshot = this.snapshot();
    for (const listener of this.listeners) listener(snapshot);
  }
}

export const solanaBalanceServiceV22 = new SolanaBalanceServiceV22();

