import { GAME_H, GAME_W } from '../constants.js';
import { musicServiceV25 } from '../audio/MusicServiceV25.js';
import { createMusicToggleV25 } from '../ui/MusicToggleV25.js';
import TitleSceneNewestV24 from './TitleSceneNewestV24.js';

// Every wallet-screen version stacks its own heading, backing bar, and $WILD
// panel on top of its parent's, so the title drew the V21-V24 chrome all at
// once - burying the "WILDCARDS STREET CHAOS" logo and the four characters.
// Only V21 guards against being run twice, so this relayout is written to be
// idempotent and runs after every call.
const SUPERSEDED_HEADING_V25 = /^NEWEST V2[123]\b/;
const SUPERSEDED_SUBTITLES_V25 = new Set([
  'PLAY FREE AS GUEST  •  PHANTOM IS OPTIONAL',
  'PLAY FREE AS GUEST  •  SOLANA WALLET OPTIONAL',
  'GUEST PLAY FREE  •  READ-ONLY SOL / $WILD / USDC',
]);

// Title art landmarks: the logo runs ~y75-390 and the four faces ~y425-545,
// so all chrome is kept above, between, or below those bands.
const STATUS_ROW_Y_V25 = 404;
const GUEST_BUTTON_Y_V25 = 576;
const WALLET_BUTTON_Y_V25 = 632;

export default class TitleSceneNewestV25 extends TitleSceneNewestV24 {
  create(...args) {
    super.create(...args);
    musicServiceV25.attach(this);
    musicServiceV25.play('game');
  }

  showWalletScreenV21() {
    super.showWalletScreenV21();
    // The base implementation clears the display list, so anything added in
    // create() is already gone; everything below is rebuilt here instead.
    if (!this.guestButtonV21) return;
    this.relayoutTitleV25();
  }

  relayoutTitleV25() {
    this.dropSupersededChromeV25();
    this.removeHeaderChromeV25();
    this.layoutStatusRowV25();
    this.shrinkModeButtonsV25();
    this.ensureMusicToggleV25();
    // Runs last: panels only land on top of each other once buttons are placed.
    this.dedupeCoincidentPanelsV25();
  }

  // A repeat call stacks its button panels exactly on the previous ones, which
  // still swallow clicks. Keep the newest of each footprint.
  dedupeCoincidentPanelsV25() {
    const round = Math.round;
    const footprint = (o) => `${round(o.x)}:${round(o.y)}:${round(o.displayWidth)}:${round(o.displayHeight)}`;
    const newest = new Map();
    for (const object of this.children.list) {
      if (object.type === 'Rectangle') newest.set(footprint(object), object);
    }
    for (const object of [...this.children.list]) {
      if (object.type === 'Rectangle' && newest.get(footprint(object)) !== object) object.destroy();
    }
  }

  // Remove older versions' headings, any duplicate text left by a repeat call,
  // and the tall backing bars / mid-screen $WILD panel.
  dropSupersededChromeV25() {
    for (const object of [...this.children.list]) {
      if (object.type !== 'Text') continue;
      const text = object.text ?? '';
      if (SUPERSEDED_HEADING_V25.test(text) || SUPERSEDED_SUBTITLES_V25.has(text)) object.destroy();
    }

    // Keep only the most recently added copy of each remaining string.
    const newestByText = new Map();
    for (const object of this.children.list) {
      if (object.type === 'Text') newestByText.set(object.text, object);
    }
    for (const object of [...this.children.list]) {
      if (object.type === 'Text' && newestByText.get(object.text) !== object) object.destroy();
    }

    const round = Math.round;
    for (const object of [...this.children.list]) {
      if (object.type !== 'Rectangle') continue;
      const isVersionBar = round(object.y) === 68 && round(object.displayHeight) === 82;
      const isMintPanel = round(object.y) === 320 && round(object.displayHeight) === 112;
      if (isVersionBar || isMintPanel) object.destroy();
    }

    this.headerBarV25?.destroy();
    this.headerRuleV25?.destroy();
  }

  findTextV25(predicate) {
    return this.children.list.find((o) => o.type === 'Text' && predicate(o.text ?? ''));
  }

  // Remove the top chrome entirely: the version banner, access-tier line, the
  // $WILD mint address + verify note, and the COPY / SOLSCAN buttons. The logo,
  // the PLAY/CONNECT menu, the status lines, and the music toggle remain.
  removeHeaderChromeV25() {
    this.headerBarV25?.destroy();
    this.headerRuleV25?.destroy();

    this.findTextV25((t) => t.startsWith('NEWEST V24'))?.destroy();
    this.findTextV25((t) => t.startsWith('GUEST: 1 LEVEL'))?.destroy();
    this.findTextV25((t) => t.startsWith('$WILD MINT'))?.destroy();
    this.copyStatusV24?.destroy();
    this.copyStatusV24 = null;

    this.removeButtonV25('COPY FULL $WILD CA');
    this.removeButtonV25('VIEW VERIFIED SOLSCAN');
  }

  // Each V24 token button is a 270-wide panel plus a centred label; destroy both.
  removeButtonV25(labelText) {
    const label = this.findTextV25((text) => text === labelText);
    if (!label) return;
    const panel = this.children.list.find(
      (o) => o.type === 'Rectangle'
        && Math.round(o.displayWidth) === 270
        && Math.round(o.x) === Math.round(label.x)
        && Math.round(o.y) === Math.round(label.y),
    );
    panel?.destroy();
    label.destroy();
  }

  // Stacked, these three ran down over the middle Wildcards' heads. One row in
  // the gap under the logo, each centred in its own third so live text updates
  // cannot collide.
  layoutStatusRowV25() {
    [this.walletStatusV21, this.balancePreviewV22, this.accessTextV23].forEach((line, index) => {
      line?.setOrigin(0.5).setFontSize(12).setStroke('#000000', 4)
        .setPosition((GAME_W / 3) * (index + 0.5), STATUS_ROW_Y_V25);
    });
  }

  // The 660x84 mode panels sat at y=473, across the faces of the two middle
  // Wildcards. Shrink them and drop them below the heads.
  shrinkModeButtonsV25() {
    this.styleModeButtonV25(this.guestButtonV21, GUEST_BUTTON_Y_V25);
    this.styleModeButtonV25(this.walletButtonV21, WALLET_BUTTON_Y_V25);
  }

  styleModeButtonV25(button, centerY) {
    if (!button) return;
    button.panel.setPosition(GAME_W / 2, centerY).setSize(420, 46);
    button.heading.setPosition(GAME_W / 2, centerY - 8).setFontSize(19).setStroke('#000000', 5);
    button.subheading.setPosition(GAME_W / 2, centerY + 14).setFontSize(10).setStroke('#000000', 3);
    // Resizing a shape leaves the old input hit area behind; rebuild both.
    button.panel.setInteractive({ useHandCursor: true });
    button.heading.setInteractive({ useHandCursor: true });
  }

  ensureMusicToggleV25() {
    if (this.musicToggleV25?.scene) return;
    this.musicToggleV25 = createMusicToggleV25(this, 14, GAME_H - 12);
  }
}
