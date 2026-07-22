import { GAME_H, GAME_W } from '../constants.js';
import { TACO_FIT_V18 } from '../config/tacoFitV18.js';
import { TACO_POWERUP_V16 } from '../config/tacoPowerupV16.js';
import GameSceneNewestV16 from './GameSceneNewestV16.js';

export default class GameSceneNewestV18 extends GameSceneNewestV16 {
  spawnWave() {
    const pickupCount = this.tacoPickupsV15?.length ?? 0;
    super.spawnWave();
    const newPickups = (this.tacoPickupsV15 ?? []).slice(pickupCount);
    for (const taco of newPickups) {
      taco.sprite.setTexture('taco_powerup_v18').setScale(TACO_FIT_V18.pickupScale);
      taco.glow.setDisplaySize(108, 78);
      taco.shadow.setDisplaySize(78, 19);
    }
  }

  playTacoPowerCutsceneV16() {
    this._tacoCutscenePlayingV16 = true;
    const shade = this.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 1)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(6999);
    const clip = this.add.video(GAME_W / 2, GAME_H / 2, 'taco_powerup_cutscene_v16')
      .setScrollFactor(0)
      .setDepth(7000)
      .setDisplaySize(TACO_FIT_V18.cutsceneWidth, TACO_FIT_V18.cutsceneHeight);
    const frame = this.add.rectangle(
      GAME_W / 2,
      GAME_H / 2,
      TACO_FIT_V18.cutsceneWidth,
      TACO_FIT_V18.cutsceneHeight,
      0x000000,
      0,
    ).setStrokeStyle(3, 0x202020, 1).setScrollFactor(0).setDepth(7001);

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      clip.destroy();
      frame.destroy();
      shade.destroy();
      this._tacoCutscenePlayingV16 = false;
      this.cameras.main.flash(160, 255, 205, 45, false);
    };

    clip.once('complete', finish);
    clip.play(false);
    this.time.delayedCall(TACO_POWERUP_V16.cutsceneDurationMs + 450, finish);
  }
}

