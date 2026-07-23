import { GAME_H } from '../constants.js';
import { musicServiceV25 } from '../audio/MusicServiceV25.js';
import { createMusicToggleV25 } from '../ui/MusicToggleV25.js';
import TitleSceneNewestV24 from './TitleSceneNewestV24.js';

// Each wallet-screen version stacked its own banner on top of its parent's, so
// the title ended up drawing the V21-V24 headings in the same spot at once.
// Keep only the newest heading and one copy of the access subtitle.
const SUPERSEDED_HEADING_V25 = /^NEWEST V2[123]\b/;
const SUPERSEDED_SUBTITLES_V25 = new Set([
  'PLAY FREE AS GUEST  •  PHANTOM IS OPTIONAL',
  'GUEST PLAY FREE  •  READ-ONLY SOL / $WILD / USDC',
]);
const CURRENT_SUBTITLE_V25 = 'GUEST: 1 LEVEL  •  WALLET: 2  •  $WILD HOLDER: ALL 5';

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
  }

  pruneStackedVersionBannersV25() {
    for (const object of [...this.children.list]) {
      if (object.type !== 'Text') continue;
      const text = object.text ?? '';
      if (SUPERSEDED_HEADING_V25.test(text) || SUPERSEDED_SUBTITLES_V25.has(text)) {
        object.destroy();
      }
    }

    // V23 and V24 both render the access subtitle; keep the topmost only.
    const duplicates = this.children.list
      .filter((object) => object.type === 'Text' && object.text === CURRENT_SUBTITLE_V25)
      .sort((a, b) => a.depth - b.depth);
    for (const extra of duplicates.slice(0, -1)) extra.destroy();
  }
}
