import { GAME_H, GAME_W } from '../constants.js';
import { INTRO_FIT_V17 } from '../config/introFitV17.js';
import TitleSceneNewestV16 from './TitleSceneNewestV16.js';

export default class TitleSceneNewestV17 extends TitleSceneNewestV16 {
  create() {
    super.create();

    // The supplied movie is 16:9, but it now renders inside a 90% safe frame.
    // This guarantees the complete source frame remains visible even when a
    // browser or display applies its own overscan around the Phaser canvas.
    this.introVideoV16?.setPosition(GAME_W / 2, GAME_H / 2)
      .setDisplaySize(INTRO_FIT_V17.safeWidth, INTRO_FIT_V17.safeHeight);
    this.introSafeFrameV17 = this.add.rectangle(
      GAME_W / 2,
      GAME_H / 2,
      INTRO_FIT_V17.safeWidth,
      INTRO_FIT_V17.safeHeight,
      0x000000,
      0,
    ).setStrokeStyle(3, 0x171717, 1).setDepth(19);
  }

  showStartScreenV16() {
    super.showStartScreenV16();
    this.introSafeFrameV17?.destroy();
    for (const child of this.children.list) {
      if (typeof child.text !== 'string') continue;
      if (child.text.includes('NEWEST V16')) {
        child.setText('NEWEST V17  •  FULL-FRAME ROAD INTRO');
      }
    }
  }
}
