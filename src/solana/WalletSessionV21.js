import { SOLANA_V21 } from '../config/solanaV21.js';

const MODE_KEY = 'wildcards-play-mode-v21';

export class WalletSessionV21 {
  constructor() {
    this.mode = 'guest';
    this.address = null;
    this.connected = false;
    this.initialized = false;
    this.provider = null;
    this.listeners = new Set();
    this._eventsBound = false;
  }

  getProvider() {
    if (typeof window === 'undefined') return null;
    const provider = window.phantom?.solana;
    return provider?.isPhantom ? provider : null;
  }

  getPreferredMode() {
    if (typeof window === 'undefined') return 'guest';
    try {
      return window.localStorage.getItem(MODE_KEY) === 'wallet' ? 'wallet' : 'guest';
    } catch {
      return 'guest';
    }
  }

  savePreferredMode(mode) {
    if (typeof window === 'undefined') return;
    try { window.localStorage.setItem(MODE_KEY, mode); } catch { /* storage can be disabled */ }
  }

  async initialize() {
    if (this.initialized) return this.snapshot();
    this.initialized = true;
    this.provider = this.getProvider();
    this.bindProviderEvents();
    if (this.getPreferredMode() === 'wallet' && this.provider) {
      await this.eagerConnect();
    } else {
      this.notify();
    }
    return this.snapshot();
  }

  bindProviderEvents() {
    if (!this.provider || this._eventsBound) return;
    this._eventsBound = true;
    this.provider.on?.('connect', (publicKey) => this.acceptPublicKey(publicKey));
    this.provider.on?.('disconnect', () => {
      this.connected = false;
      this.address = null;
      this.mode = 'guest';
      this.savePreferredMode('guest');
      this.notify();
    });
    this.provider.on?.('accountChanged', (publicKey) => {
      if (publicKey) this.acceptPublicKey(publicKey);
      else {
        this.connected = false;
        this.address = null;
        this.notify();
      }
    });
  }

  acceptPublicKey(publicKey) {
    const address = publicKey?.toString?.() ?? publicKey?.toBase58?.() ?? String(publicKey ?? '');
    if (!address) return;
    this.address = address;
    this.connected = true;
    this.mode = 'wallet';
    this.savePreferredMode('wallet');
    this.notify();
  }

  async eagerConnect() {
    if (!this.provider) return { ok: false, reason: 'missing' };
    try {
      const response = await this.provider.connect({ onlyIfTrusted: true });
      this.acceptPublicKey(response?.publicKey ?? this.provider.publicKey);
      return { ok: true, snapshot: this.snapshot() };
    } catch {
      this.mode = 'guest';
      this.connected = false;
      this.address = null;
      this.notify();
      return { ok: false, reason: 'not-trusted' };
    }
  }

  async connectPhantom() {
    this.provider = this.getProvider();
    this.bindProviderEvents();
    if (!this.provider) return { ok: false, reason: 'missing', installUrl: SOLANA_V21.installUrl };
    try {
      const response = this.provider.isConnected
        ? { publicKey: this.provider.publicKey }
        : await this.provider.connect();
      this.acceptPublicKey(response?.publicKey ?? this.provider.publicKey);
      return { ok: true, snapshot: this.snapshot() };
    } catch (error) {
      const rejected = error?.code === 4001;
      return { ok: false, reason: rejected ? 'rejected' : 'error', error };
    }
  }

  useGuest() {
    this.mode = 'guest';
    this.savePreferredMode('guest');
    this.notify();
    return this.snapshot();
  }

  async disconnect() {
    try { await this.provider?.disconnect?.(); } catch { /* retain guest fallback */ }
    this.connected = false;
    this.address = null;
    return this.useGuest();
  }

  snapshot() {
    return Object.freeze({
      mode: this.mode,
      connected: this.connected,
      address: this.address,
      shortAddress: this.shortAddress(),
      network: SOLANA_V21.network,
      transactionsEnabled: SOLANA_V21.transactionsEnabled,
    });
  }

  shortAddress() {
    if (!this.address) return 'GUEST';
    return this.address.length > 12
      ? `${this.address.slice(0, 5)}…${this.address.slice(-5)}`
      : this.address;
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

export const walletSessionV21 = new WalletSessionV21();

