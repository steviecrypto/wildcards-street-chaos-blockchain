import { GAME_H, GAME_W } from '../constants.js';
import { musicServiceV25 } from '../audio/MusicServiceV25.js';
import { createMusicToggleV25 } from '../ui/MusicToggleV25.js';
import TitleSceneNewestV24 from './TitleSceneNewestV24.js';

// Each wallet-screen version stacked its own banner on top of its parent's, so
// the title drew the V21-V24 headings (and their black backing bars) in the
// same spot at once. Keep only the newest heading and one access subtitle.
const SUPERSEDED_HEADING_V25 = /^NEWEST V2[123]\b/;
const SUPERSEDED_SUBTITLES_V25 = new Set([
  'PLAY FREE AS GUEST  •  PHANTOM IS OPTIONAL',
  'GUEST PLAY FREE  •  READ-ONLY SOL / $WILD / USDC',
]);
const CURRENT_SUBTITLE_V25 = 'GUEST: 1 LEVEL  •  WALLET: 2  •  $WILD HOLDER: ALL 5';

// The "WILDCARDS STREET CHAOS" logo runs from roughly y=75 to y=390 in the
// title art, so all wallet/token chrome is packed into the strip above it.
const HEADER_HEIGHT_V25 = 66;

export default class TitleSceneNewestV25 extends TitleSceneNewestV24 {
  create(...args) {
    super.create(...args);
    musicServiceV25.attach(this);
    musicServiceV25.play('game');
    createMusicToggleV25(this, 14, GAME_H - 12);
  }

  showWalletScreenV21() {
    super.showWalletScreenV21();
    this.pruneStackedVersionBannersV25();
    this.compactHeaderV25();
  }

  pruneStackedVersionBannersV25() {
    for (const object of [...this.children.list]) {
      if (object.type !== 'Text') continue;
      const text = object.text ?? '';
      if (SUPERSEDED_HEADING_V25.test(text) || SUPERSEDED_SUBTITLES_V25.has(text)) {
        object.destroy();
      }
    }

    const duplicates = this.children.list
      .filter((object) => object.type === 'Text' && object.text === CURRENT_SUBTITLE_V25)
      .sort((a, b) => a.depth - b.depth);
    for (const extra of duplicates.slice(0, -1)) extra.destroy();
  }

  findTextV25(predicate) {
    return this.children.list.find(
      (object) => object.type === 'Text' && predicate(object.text ?? ''),
    );
  }

  // Collapse the tall version banner and the mid-screen $WILD panel into one
  // slim header so the logo underneath stays visible.
  compactHeaderV25() {
    const round = Math.round;
    for (const object of [...this.children.list]) {
      if (object.type !== 'Rectangle') continue;
      const isVersionBar = round(object.y) === 68 && round(object.displayHeight) === 82;
      const isMintPanel = round(object.y) === 320 && round(object.displayHeight) === 112;
      if (isVersionBar || isMintPanel) object.destroy();
    }

    const bar = this.add.rectangle(GAME_W / 2, HEADER_HEIGHT_V25 / 2, GAME_W, HEADER_HEIGHT_V25, 0x05050a, 0.9)
      .setDepth(76);
    this.add.rectangle(GAME_W / 2, HEADER_HEIGHT_V25, GAME_W, 2, 0xffd23f, 0.8).setDepth(77);
    this.headerBarV25 = bar;

    const place = (object, x, y, fontSize, color) => {
      if (!object) return;
      object.setOrigin(0, 0).setPosition(x, y).setFontSize(fontSize).setStroke('#000000', 3);
      if (color) object.setColor(color);
    };

    place(this.findTextV25((t) => t.startsWith('NEWEST V24')), 20, 7, 13, '#ffd86b');
    place(this.findTextV25((t) => t === CURRENT_SUBTITLE_V25), 20, 26, 11, '#ffffff');
    place(this.findTextV25((t) => t.startsWith('$WILD MINT')), 20, 44, 11, '#fff2a8');
    place(this.copyStatusV24, 440, 45, 10, '#ffcf66');

    this.moveHeaderButtonV25('COPY FULL $WILD CA', 1000, 20);
    this.moveHeaderButtonV25('VIEW VERIFIED SOLSCAN', 1000, 48);

    // Drop the status lines clear of the logo's lower edge without crowding
    // the PLAY AS GUEST panel that starts at y=473.
    this.walletStatusV21?.setY(404);
    this.balancePreviewV22?.setY(428);
    this.accessTextV23?.setY(452);
  }

  // The V24 buttons are a 270x38 panel plus a centered label; shrink both and
  // move them into the header.
  moveHeaderButtonV25(labelText, x, y) {
    const label = this.findTextV25((text) => text === labelText);
    if (!label) return;
    const panel = this.children.list.find(
      (object) => object.type === 'Rectangle'
        && Math.round(object.displayWidth) === 270
        && Math.round(object.x) === Math.round(label.x)
        && Math.round(object.y) === Math.round(label.y),
    );
    panel?.setPosition(x, y).setSize(200, 24).setDepth(78);
    label.setPosition(x, y).setFontSize(11).setDepth(79);
  }
}
