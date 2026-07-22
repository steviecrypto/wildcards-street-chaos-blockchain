import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { SOLANA_V21 } from '../../src/config/solanaV21.js';
import { WalletSessionV21 } from '../../src/solana/WalletSessionV21.js';

const root = path.resolve(import.meta.dirname, '../..');

describe('V21 optional Solana and Phantom wallet mode', () => {
  it('defaults to unrestricted guest play with transactions disabled', () => {
    const session = new WalletSessionV21();
    expect(session.snapshot()).toMatchObject({
      mode: 'guest',
      connected: false,
      shortAddress: 'GUEST',
      transactionsEnabled: false,
    });
    expect(SOLANA_V21.tokenMint).toBeNull();
    expect(SOLANA_V21.rewardProgramId).toBeNull();
  });

  it('stores only the public address returned by Phantom', () => {
    const session = new WalletSessionV21();
    session.acceptPublicKey({ toString: () => 'ABCDE1234567890VWXYZ' });
    expect(session.connected).toBe(true);
    expect(session.address).toBe('ABCDE1234567890VWXYZ');
    expect(session.shortAddress()).toBe('ABCDE…VWXYZ');
  });

  it('requests trusted reconnect without opening a permission popup', async () => {
    const session = new WalletSessionV21();
    session.provider = {
      connect: vi.fn().mockResolvedValue({ publicKey: { toString: () => 'TrustedAddress123' } }),
    };
    const result = await session.eagerConnect();
    expect(result.ok).toBe(true);
    expect(session.provider.connect).toHaveBeenCalledWith({ onlyIfTrusted: true });
  });

  it('keeps Guest and Phantom as separate choices on the title screen', () => {
    const title = fs.readFileSync(path.join(root, 'src/scenes/TitleSceneNewestV21.js'), 'utf8');
    expect(title).toContain('PLAY AS GUEST');
    expect(title).toContain('CONNECT PHANTOM');
    expect(title).toContain('walletSessionV21.connectPhantom()');
    expect(title).toContain("this.scene.start('Select')");
  });

  it('preserves the complete V20 gameplay stack', () => {
    const game = fs.readFileSync(path.join(root, 'src/scenes/GameSceneNewestV21.js'), 'utf8');
    const main = fs.readFileSync(path.join(root, 'src/main-newest-v21.js'), 'utf8');
    expect(game).toContain("from './GameSceneNewestV20.js'");
    expect(main).toContain('BootSceneNewestV20');
    expect(main).toContain('SelectSceneV21');
  });
});

