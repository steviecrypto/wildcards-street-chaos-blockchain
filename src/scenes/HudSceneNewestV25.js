import { GAME_H } from '../constants.js';
import { createMusicToggleV25 } from '../ui/MusicToggleV25.js';
import HudSceneNewestV23 from './HudSceneNewestV23.js';

// Every HUD version from V7 on stacked its own dev banner below the main bar,
// so gameplay carried a column of black boxes down the right side: NEWEST
// V7-V21, the wallet mode line, the V22 balances, and the V23 access tier.
// Strip that whole band.
//
// Kept: the functional HUD above y=88 (portrait, health, score, TIME, lives)
// and the super-move status line, which sits inside the band at y=91 and is
// rewritten every frame by update().
const BANNER_BAND_TOP_V25 = 88;
const BANNER_BAND_BOTTOM_V25 = 240;
const BANNER_MIN_DEPTH_V25 = 8999;
const VERSION_LABEL_V25 = /^NEWEST V\d+/;

export default class HudSceneNewestV25 extends HudSceneNewestV23 {
  create(data) {
    super.create(data);
    this.removeVersionBannersV25();
    // Bottom-left: the top bar and the bottom-right controls line are taken.
    this.soundToggleV25 = createMusicToggleV25(this, 14, GAME_H - 12);
  }

  removeVersionBannersV25() {
    // Stop the live wallet / balance / access feeds first: their subscriptions
    // write to these labels, and writing to a destroyed Text throws.
    this.unsubscribeWalletV21?.();
    this.unsubscribeBalancesV22?.();
    this.unsubscribeAccessV23?.();
    this.unsubscribeWalletV21 = null;
    this.unsubscribeBalancesV22 = null;
    this.unsubscribeAccessV23 = null;

    for (const label of [this.walletTextV21, this.balanceTextV22, this.accessTextV23]) {
      label?.destroy();
    }
    this.walletTextV21 = null;
    this.balanceTextV22 = null;
    this.accessTextV23 = null;

    for (const object of [...this.children.list]) {
      if (object === this.superStatus) continue; // gameplay info, not a banner
      if (object.depth < BANNER_MIN_DEPTH_V25) continue;
      if (object.y < BANNER_BAND_TOP_V25 || object.y > BANNER_BAND_BOTTOM_V25) continue;
      if (object.type === 'Rectangle' || VERSION_LABEL_V25.test(object.text ?? '')) {
        object.destroy();
      }
    }
  }
}
