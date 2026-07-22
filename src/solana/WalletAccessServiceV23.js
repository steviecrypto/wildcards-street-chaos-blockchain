import { SOLANA_V22 } from '../config/solanaV22.js';
import { resolveCampaignAccessV23 } from '../config/accessPolicyV23.js';
import { isSolanaPublicKeyV22 } from './SolanaBalanceServiceV22.js';

async function rpcWildAccountsV23(owner, fetchImpl, rpcUrl) {
  const response = await fetchImpl(rpcUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0', id: 'wild-holder-v23', method: 'getTokenAccountsByOwner',
      params: [
        owner,
        { mint: SOLANA_V22.tokens.WILD.mint },
        { encoding: 'jsonParsed', commitment: 'confirmed' },
      ],
    }),
  });
  if (!response.ok) throw new Error(`Solana RPC HTTP ${response.status}`);
  const payload = await response.json();
  if (payload.error) throw new Error(payload.error.message || 'Solana RPC error');
  return payload.result?.value || [];
}

export function sumWildAtomicV23(accounts = []) {
  let total = 0n;
  for (const entry of accounts) {
    total += BigInt(entry?.account?.data?.parsed?.info?.tokenAmount?.amount || '0');
  }
  return total.toString();
}

export async function readWildAtomicV23(owner, options = {}) {
  if (!isSolanaPublicKeyV22(owner)) throw new Error('Invalid Solana owner address');
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  if (!options.skipApi && typeof window !== 'undefined') {
    try {
      const response = await fetchImpl(`/api/solana-access-v23?owner=${encodeURIComponent(owner)}`);
      const type = response.headers?.get?.('content-type') || '';
      if (response.ok && type.includes('application/json')) {
        const payload = await response.json();
        if (payload?.ok && typeof payload.wildAtomic === 'string') return payload.wildAtomic;
      }
    } catch { /* local Vite uses direct public RPC fallback */ }
  }
  return sumWildAtomicV23(await rpcWildAccountsV23(owner, fetchImpl, options.rpcUrl || SOLANA_V22.rpcUrl));
}

export class WalletAccessServiceV23 {
  constructor(options = {}) {
    this.options = options;
    this.connected = false;
    this.owner = null;
    this.holderStatus = 'idle';
    this.wildAtomic = '0';
    this.error = null;
    this.listeners = new Set();
    this.walletUnsubscribe = null;
    this.requestNumber = 0;
  }

  start(walletSession) {
    this.walletUnsubscribe?.();
    this.walletUnsubscribe = walletSession.subscribe((wallet) => {
      if (!wallet.connected || !wallet.address) return this.reset();
      this.connected = true;
      if (wallet.address !== this.owner) {
        this.owner = wallet.address;
        this.verifyHolder();
      } else {
        this.notify();
      }
    });
    return this;
  }

  reset() {
    this.requestNumber += 1;
    this.connected = false;
    this.owner = null;
    this.holderStatus = 'idle';
    this.wildAtomic = '0';
    this.error = null;
    this.notify();
  }

  async verifyHolder() {
    if (!this.connected || !this.owner) return this.snapshot();
    const request = ++this.requestNumber;
    const owner = this.owner;
    this.holderStatus = 'loading';
    this.error = null;
    this.notify();
    try {
      const wildAtomic = await readWildAtomicV23(owner, this.options);
      if (request !== this.requestNumber || owner !== this.owner) return this.snapshot();
      this.wildAtomic = wildAtomic;
      this.holderStatus = 'ready';
    } catch (error) {
      if (request !== this.requestNumber || owner !== this.owner) return this.snapshot();
      this.wildAtomic = '0';
      this.holderStatus = 'error';
      this.error = error?.message || 'Holder verification failed';
    }
    this.notify();
    return this.snapshot();
  }

  snapshot() {
    const access = resolveCampaignAccessV23(this);
    return Object.freeze({
      connected: this.connected,
      owner: this.owner,
      holderStatus: this.holderStatus,
      wildAtomic: this.wildAtomic,
      error: this.error,
      access,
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

export const walletAccessServiceV23 = new WalletAccessServiceV23();

