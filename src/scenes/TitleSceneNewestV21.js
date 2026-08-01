import Phaser from 'phaser';
import { GAME_H, GAME_W } from '../constants.js';
import { SOLANA_V21 } from '../config/solanaV21.js';
import { walletSessionV21 } from '../solana/WalletSessionV21.js';
import { createHtmlVideoOverlayV19 } from '../ui/HtmlVideoOverlayV19.js';

const COLORS = {
  selected: 0xab7cff,
  guest: 0x33ccff,
  wallet: 0x9d72ff,
};

export default class TitleSceneNewestV21 extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    this._introPlayingV21 = true;
    this._walletScreenShownV21 = false;
    this.selectedModeV21 = walletSessionV21.getPreferredMode() === 'wallet' ? 1 : 0;
    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 1).setOrigin(0, 0);
    this.introOverlayV21 = createHtmlVideoOverlayV19({
      source: '/assets/loading/loading_page_source_v16.mp4',
      muted: true,
      label: 'TAP OR PRESS ENTER TO SKIP',
      onFinish: () => this.showWalletScreenV21(),
    });

    this.unsubscribeWalletV21 = walletSessionV21.subscribe(() => this.refreshWalletUiV21());
    walletSessionV21.initialize();
    this.input.keyboard.on('keydown-ENTER', () => this.handleConfirmV21());
    this.input.keyboard.on('keydown-SPACE', () => this.handleConfirmV21());
    this.input.keyboard.on('keydown-UP', () => this.chooseModeV21(-1));
    this.input.keyboard.on('keydown-DOWN', () => this.chooseModeV21(1));
    this.input.keyboard.on('keydown-G', () => { this.selectedModeV21 = 0; this.activateModeV21(); });
    this.input.keyboard.on('keydown-P', () => { this.selectedModeV21 = 1; this.activateModeV21(); });
    this.input.keyboard.on('keydown-X', () => this.disconnectWalletV21());
    this.events.once('shutdown', () => {
      this.introOverlayV21?.finish();
      this.unsubscribeWalletV21?.();
    });
  }

  handleConfirmV21() {
    if (this._introPlayingV21) {
      this.introOverlayV21?.finish();
      return;
    }
    if (this._walletScreenShownV21) this.activateModeV21();
  }

  showWalletScreenV21() {
    if (!this._introPlayingV21) return;
    this._introPlayingV21 = false;
    this.children.removeAll(true);
    this.add.image(GAME_W / 2, GAME_H / 2, 'bg_title').setDisplaySize(GAME_W, GAME_H);
    this.add.rectangle(GAME_W / 2, 68, 880, 82, 0x000000, 0.86)
      .setStrokeStyle(3, 0x9d72ff, 0.9);
    this.add.text(GAME_W / 2, 43, 'NEWEST V21  •  SOLANA WALLET EDITION', {
      fontFamily: 'monospace', fontSize: 25, fontStyle: 'bold',
      color: '#c5a7ff', stroke: '#000', strokeThickness: 7,
    }).setOrigin(0.5).setDepth(40);
    this.add.text(GAME_W / 2, 82, 'PLAY FREE AS GUEST  •  SOLANA WALLET OPTIONAL', {
      fontFamily: 'monospace', fontSize: 17, fontStyle: 'bold',
      color: '#ffffff', stroke: '#000', strokeThickness: 5,
    }).setOrigin(0.5).setDepth(40);

    this.walletStatusV21 = this.add.text(GAME_W / 2, 412, '', {
      fontFamily: 'monospace', fontSize: 18, fontStyle: 'bold',
      color: '#d8c8ff', stroke: '#000', strokeThickness: 6,
    }).setOrigin(0.5).setDepth(50);

    this.guestButtonV21 = this.makeModeButtonV21({
      y: 485, title: 'PLAY AS GUEST', detail: 'NO WALLET REQUIRED  •  PRESS G', color: COLORS.guest,
      onSelect: () => { this.selectedModeV21 = 0; this.activateModeV21(); },
    });
    this.walletButtonV21 = this.makeModeButtonV21({
      y: 590, title: 'CONNECT SOLANA WALLET', detail: 'PHANTOM / SEED VAULT / MWA  •  PRESS P', color: COLORS.wallet,
      onSelect: () => { this.selectedModeV21 = 1; this.activateModeV21(); },
    });
    this.helpV21 = this.add.text(GAME_W / 2, 673, '↑/↓ SELECT  •  ENTER CONFIRM  •  X DISCONNECT WALLET', {
      fontFamily: 'monospace', fontSize: 15, fontStyle: 'bold',
      color: '#f4f4f4', stroke: '#000', strokeThickness: 5,
    }).setOrigin(0.5).setDepth(50);
    this._walletScreenShownV21 = true;
    this.refreshWalletUiV21();
  }

  makeModeButtonV21({ y, title, detail, color, onSelect }) {
    const panel = this.add.rectangle(GAME_W / 2, y, 660, 84, 0x08080b, 0.94)
      .setStrokeStyle(3, color, 1).setInteractive({ useHandCursor: true }).setDepth(45);
    const heading = this.add.text(GAME_W / 2, y - 14, title, {
      fontFamily: 'monospace', fontSize: 27, fontStyle: 'bold',
      color: '#ffffff', stroke: '#000', strokeThickness: 7,
    }).setOrigin(0.5).setDepth(50);
    const subheading = this.add.text(GAME_W / 2, y + 20, detail, {
      fontFamily: 'monospace', fontSize: 14, fontStyle: 'bold',
      color: '#d7d7d7', stroke: '#000', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(50);
    panel.on('pointerdown', onSelect);
    heading.setInteractive({ useHandCursor: true }).on('pointerdown', onSelect);
    return { panel, heading, subheading, color };
  }

  chooseModeV21(direction) {
    if (!this._walletScreenShownV21) return;
    this.selectedModeV21 = Phaser.Math.Wrap(this.selectedModeV21 + direction, 0, 2);
    this.refreshWalletUiV21();
  }

  async activateModeV21() {
    if (!this._walletScreenShownV21) return;
    if (this.selectedModeV21 === 0) {
      walletSessionV21.useGuest();
      this.scene.start('Select');
      return;
    }

    this.walletStatusV21?.setText('WAITING FOR WALLET APPROVAL…').setColor('#fff36b');
    const result = await walletSessionV21.connectWallet();
    if (result.ok) {
      this.scene.start('Select');
    } else if (result.reason === 'missing') {
      this.walletStatusV21?.setText('NO COMPATIBLE SOLANA WALLET FOUND').setColor('#ffcf66');
      if (!walletSessionV21.snapshot().mobileWalletAdapter) {
        window.open(result.installUrl, '_blank', 'noopener,noreferrer');
      }
    } else if (result.reason === 'rejected') {
      this.walletStatusV21?.setText('CONNECTION CANCELED • GUEST PLAY IS STILL AVAILABLE').setColor('#ffcf66');
    } else {
      this.walletStatusV21?.setText('WALLET CONNECTION FAILED • TRY AGAIN OR PLAY AS GUEST').setColor('#ff7b72');
    }
  }

  async disconnectWalletV21() {
    await walletSessionV21.disconnect();
    this.selectedModeV21 = 0;
    this.refreshWalletUiV21();
  }

  refreshWalletUiV21() {
    if (!this._walletScreenShownV21) return;
    const snapshot = walletSessionV21.snapshot();
    const connectedText = snapshot.connected
      ? `${(snapshot.walletName || 'SOLANA WALLET').toUpperCase()} CONNECTED: ${snapshot.shortAddress}  •  ${snapshot.network.toUpperCase()}`
      : `SOLANA READY  •  ${SOLANA_V21.transactionsEnabled ? 'TRANSACTIONS ENABLED' : 'NO TRANSACTIONS OR FEES'}`;
    this.walletStatusV21.setText(connectedText).setColor(snapshot.connected ? '#83ffbd' : '#d8c8ff');
    for (const [index, button] of [this.guestButtonV21, this.walletButtonV21].entries()) {
      const selected = index === this.selectedModeV21;
      button.panel.setStrokeStyle(selected ? 6 : 3, selected ? COLORS.selected : button.color, 1);
      button.panel.setFillStyle(selected ? 0x25153b : 0x08080b, selected ? 0.97 : 0.94);
      button.heading.setScale(selected ? 1.08 : 1);
    }
    if (snapshot.connected) {
      this.walletButtonV21.heading.setText(`CONTINUE WITH ${snapshot.shortAddress}`);
      this.walletButtonV21.subheading.setText(`${(snapshot.walletName || 'SOLANA WALLET').toUpperCase()} CONNECTED  •  PRESS P OR ENTER`);
    } else {
      this.walletButtonV21.heading.setText('CONNECT SOLANA WALLET');
      this.walletButtonV21.subheading.setText('PHANTOM / SEED VAULT / MWA  •  PRESS P');
    }
  }
}
