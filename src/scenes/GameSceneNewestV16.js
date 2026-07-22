import { GAME_H, GAME_W } from '../constants.js';
import { TACO_POWERUP_V16 } from '../config/tacoPowerupV16.js';
import GameSceneNewestV15 from './GameSceneNewestV15.js';

export default class GameSceneNewestV16 extends GameSceneNewestV15 {
  create(data = {}) {
    this._tacoCutscenePlayingV16 = false;
    super.create(data);
  }

  update(now, dtMs) {
    if (this._tacoCutscenePlayingV16) return;
    super.update(now, dtMs);
  }

  // V15 calls this method by name when a taco is touched.  V16 keeps the
  // pickup placement and replaces the collection response with Hemi's exact
  // two-second HEALTH +100 cut-in from the supplied public post.
  collectTacoPowerupV15(taco) {
    if (this._tacoCutscenePlayingV16) return;
    taco.collect();
    this.player.hp = Math.min(this.player.maxHp, this.player.hp + TACO_POWERUP_V16.healHp);
    this.player.superReadyAt = 0;
    this.player.invulnUntil = Math.max(this.player.invulnUntil, this.time.now + 3200);
    this.player.pendingHits = [];
    for (const enemy of this.enemies) enemy.pendingHits = [];
    this.score += TACO_POWERUP_V16.score;
    this.playTacoPowerCutsceneV16();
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
      .setDisplaySize(GAME_W, GAME_H);

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      clip.destroy();
      shade.destroy();
      this._tacoCutscenePlayingV16 = false;
      this.cameras.main.flash(160, 255, 205, 45, false);
    };

    clip.once('complete', finish);
    clip.play(false);
    this.time.delayedCall(TACO_POWERUP_V16.cutsceneDurationMs + 450, finish);
  }
}

