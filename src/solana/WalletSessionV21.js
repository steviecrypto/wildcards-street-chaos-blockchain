import { getWallets } from '@wallet-standard/app';
import {
  createDefaultAuthorizationCache,
  createDefaultChainSelector,
  createDefaultWalletNotFoundHandler,
  registerMwa,
} from '@solana-mobile/wallet-standard-mobile';
import { SOLANA_V21 } from '../config/solanaV21.js';

const MODE_KEY = 'wildcards-play-mode-v21';
const MAINNET_CHAIN = 'solana:mainnet';
const CONNECT_FEATURE = 'standard:connect';
const DISCONNECT_FEATURE = 'standard:disconnect';
const EVENTS_FEATURE = 'standard:events';

let mwaRegistered = false;

function isAndroid() {
  return typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent || '');
}

function registerMobileWalletAdapter() {
  if (mwaRegistered || typeof window === 'undefined' || !isAndroid()) return;
  mwaRegistered = true;
  registerMwa({
    appIdentity: {
      name: 'Wildcards: Street Chaos',
      uri: window.location.origin,
      icon: '/icons/wildcards-seeker-icon.svg',
    },
    authorizationCache: createDefaultAuthorizationCache(),
    chains: [MAINNET_CHAIN],
    chainSelector: createDefaultChainSelector(),
    onWalletNotFound: createDefaultWalletNotFoundHandler(),
  });
}

export class WalletSessionV21 {
  constructor() {
    this.mode = 'guest';
    this.address = null;
    this.connected = false;
    this.initialized = false;
    this.provider = null;
    this.walletStandardWallet = null;
    this.walletName = null;
    this.listeners = new Set();
    this._eventsBound = false;
    this._walletStandardOff = null;
  }

  getInjectedProvider() {
    if (typeof window === 'undefined') return null;
    const provider = window.phantom?.solana ?? window.solana;
    return provider?.isPhantom ? provider : null;
  }

  getWalletStandardWallets() {
    registerMobileWalletAdapter();
    return getWallets().get().filter((wallet) => wallet?.features?.[CONNECT_FEATURE]);
  }

  chooseWalletStandardWallet() {
    const wallets = this.getWalletStandardWallets();
    if (!wallets.length) return null;
    return wallets.find((wallet) => wallet.name === 'Mobile Wallet Adapter')
      ?? wallets.find((wallet) => /seed vault|phantom/i.test(wallet.name || ''))
      ?? wallets[0];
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
    registerMobileWalletAdapter();
    this.provider = this.getInjectedProvider();
    this.bindProviderEvents();
    if (this.getPreferredMode() === 'wallet') await this.eagerConnect();
    else this.notify();
    return this.snapshot();
  }

  bindProviderEvents() {
    if (!this.provider || this._eventsBound) return;
    this._eventsBound = true;
    this.provider.on?.('connect', (publicKey) => this.acceptPublicKey(publicKey, 'Phantom'));
    this.provider.on?.('disconnect', () => this.clearWallet());
    this.provider.on?.('accountChanged', (publicKey) => {
      if (publicKey) this.acceptPublicKey(publicKey, 'Phantom');
      else this.clearWallet();
    });
  }

  bindWalletStandardEvents(wallet) {
    this._walletStandardOff?.();
    this._walletStandardOff = wallet?.features?.[EVENTS_FEATURE]?.on?.('change', ({ accounts } = {}) => {
      const account = accounts?.[0] ?? wallet.accounts?.[0];
      if (account?.address) this.acceptPublicKey(account.address, wallet.name);
      else this.clearWallet();
    }) ?? null;
  }

  acceptPublicKey(publicKey, walletName = 'Solana Wallet') {
    const address = publicKey?.address
      ?? publicKey?.toString?.()
      ?? publicKey?.toBase58?.()
      ?? String(publicKey ?? '');
    if (!address) return;
    this.address = address;
    this.connected = true;
    this.mode = 'wallet';
    this.walletName = walletName;
    this.savePreferredMode('wallet');
    this.notify();
  }

  clearWallet() {
    this.connected = false;
    this.address = null;
    this.mode = 'guest';
    this.walletName = null;
    this.savePreferredMode('guest');
    this.notify();
  }

  async eagerConnect() {
    this.provider = this.getInjectedProvider();
    if (this.provider) {
      this.bindProviderEvents();
      try {
        const response = await this.provider.connect({ onlyIfTrusted: true });
        this.acceptPublicKey(response?.publicKey ?? this.provider.publicKey, 'Phantom');
        return { ok: true, snapshot: this.snapshot() };
      } catch { /* try Wallet Standard silently */ }
    }

    const wallet = this.chooseWalletStandardWallet();
    if (wallet) {
      try {
        const result = await wallet.features[CONNECT_FEATURE].connect({ silent: true });
        const account = result?.accounts?.[0] ?? wallet.accounts?.[0];
        if (account?.address) {
          this.walletStandardWallet = wallet;
          this.bindWalletStandardEvents(wallet);
          this.acceptPublicKey(account.address, wallet.name);
          return { ok: true, snapshot: this.snapshot() };
        }
      } catch { /* guest fallback */ }
    }

    this.mode = 'guest';
    this.connected = false;
    this.address = null;
    this.walletName = null;
    this.notify();
    return { ok: false, reason: 'not-trusted' };
  }

  async connectWallet() {
    this.provider = this.getInjectedProvider();
    if (this.provider) {
      this.bindProviderEvents();
      try {
        const response = this.provider.isConnected
          ? { publicKey: this.provider.publicKey }
          : await this.provider.connect();
        this.acceptPublicKey(response?.publicKey ?? this.provider.publicKey, 'Phantom');
        return { ok: true, snapshot: this.snapshot() };
      } catch (error) {
        if (error?.code === 4001) return { ok: false, reason: 'rejected', error };
      }
    }

    const wallet = this.chooseWalletStandardWallet();
    if (!wallet) return { ok: false, reason: 'missing', installUrl: SOLANA_V21.installUrl };
    try {
      const result = await wallet.features[CONNECT_FEATURE].connect();
      const account = result?.accounts?.[0] ?? wallet.accounts?.[0];
      if (!account?.address) return { ok: false, reason: 'error' };
      this.walletStandardWallet = wallet;
      this.bindWalletStandardEvents(wallet);
      this.acceptPublicKey(account.address, wallet.name);
      return { ok: true, snapshot: this.snapshot() };
    } catch (error) {
      const message = String(error?.message || '').toLowerCase();
      const rejected = error?.code === 4001 || message.includes('cancel') || message.includes('reject');
      return { ok: false, reason: rejected ? 'rejected' : 'error', error };
    }
  }

  // Kept for existing scenes and tests. It now supports Phantom, Seed Vault,
  // and any compatible Solana Mobile Wallet Adapter wallet.
  connectPhantom() {
    return this.connectWallet();
  }

  useGuest() {
    this.mode = 'guest';
    this.savePreferredMode('guest');
    this.notify();
    return this.snapshot();
  }

  async disconnect() {
    try { await this.provider?.disconnect?.(); } catch { /* retain guest fallback */ }
    try {
      await this.walletStandardWallet?.features?.[DISCONNECT_FEATURE]?.disconnect?.();
    } catch { /* retain guest fallback */ }
    this.walletStandardWallet = null;
    this._walletStandardOff?.();
    this._walletStandardOff = null;
    this.connected = false;
    this.address = null;
    this.walletName = null;
    return this.useGuest();
  }

  snapshot() {
    return Object.freeze({
      mode: this.mode,
      connected: this.connected,
      address: this.address,
      shortAddress: this.shortAddress(),
      walletName: this.walletName,
      network: SOLANA_V21.network,
      transactionsEnabled: SOLANA_V21.transactionsEnabled,
      mobileWalletAdapter: isAndroid(),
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
