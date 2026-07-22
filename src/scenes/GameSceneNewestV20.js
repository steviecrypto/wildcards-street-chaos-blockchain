import { GAME_W } from '../constants.js';
import { MINI_HEMI_SWARM_V20 } from '../config/playerSupersV20.js';
import { TACO_PRESENTATION_V20 } from '../config/tacoPresentationV20.js';
import MiniHemiV20 from '../entities/MiniHemiV20.js';
import PlayerSmoothV20, { GULLY_KILT_ATLAS_V20 } from '../entities/PlayerSmoothV20.js';
import { createHtmlVideoOverlayV20 } from '../ui/HtmlVideoOverlayV20.js';
import GameSceneNewestV19 from './GameSceneNewestV19.js';

export default class GameSceneNewestV20 extends GameSceneNewestV19 {
  create(data = {}) {
    super.create(data);
    Object.setPrototypeOf(this.player, PlayerSmoothV20.prototype);
    this.player.skinV20 = data.character?.skinV20 ?? 'classic';
    if (this.player.key === 'gully' && this.player.skinV20 === 'kilt') {
      this.player.sprite.setTexture(GULLY_KILT_ATLAS_V20, 'idle_0');
      this.player.render();
    }
  }

  spawnWave() {
    const pickupCount = this.tacoPickupsV15?.length ?? 0;
    super.spawnWave();
    const newPickups = (this.tacoPickupsV15 ?? []).slice(pickupCount);
    for (const taco of newPickups) this.installVisibleTacoV20(taco);
  }

  installVisibleTacoV20(taco) {
    taco.sprite
      .setTexture(TACO_PRESENTATION_V20.pickupTexture)
      .setScale(TACO_PRESENTATION_V20.pickupScale)
      .setDepth(taco.y + 2);
    taco.glow.setDisplaySize(224, 168).setAlpha(0.34);
    taco.shadow.setDisplaySize(142, 30);

    const beacon = this.add.rectangle(taco.x, taco.y - 102, 18, 240, 0xffd23f, 0.22)
      .setDepth(taco.y - 3)
      .setBlendMode('ADD');
    const ring = this.add.ellipse(taco.x, taco.y - 82, 208, 150, 0xffd23f, 0)
      .setStrokeStyle(4, 0xffd23f, 0.85)
      .setDepth(taco.y + 1);
    const label = this.add.text(taco.x, taco.y - 190, TACO_PRESENTATION_V20.markerText, {
      fontFamily: 'monospace', fontSize: 26, fontStyle: 'bold',
      color: '#fff36b', stroke: '#5b1700', strokeThickness: 8,
    }).setOrigin(0.5).setDepth(taco.y + 3);

    const beaconTween = this.tweens.add({
      targets: [beacon, ring],
      alpha: { from: 0.22, to: 0.78 },
      scaleX: { from: 0.82, to: 1.12 },
      duration: 480,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
    });
    const labelTween = this.tweens.add({
      targets: label,
      y: taco.y - 200,
      duration: 620,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
    });

    const baseDestroy = taco.destroy.bind(taco);
    taco.destroy = () => {
      beaconTween.stop();
      labelTween.stop();
      beacon.destroy();
      ring.destroy();
      label.destroy();
      baseDestroy();
    };
  }

  releaseMiniHemiSwarmV12(now) {
    for (const mini of this.miniHemisV12) mini.exit();
    this.miniHemisV12 = [];
    this.player.superReadyAt = now + MINI_HEMI_SWARM_V20.cooldownMs;
    for (let index = 0; index < MINI_HEMI_SWARM_V20.count; index += 1) {
      this.miniHemisV12.push(new MiniHemiV20(this, this.player, index, now));
    }

    const title = this.add.text(GAME_W / 2, 145, MINI_HEMI_SWARM_V20.displayName, {
      fontFamily: 'monospace', fontSize: 43, fontStyle: 'bold',
      color: '#ff9c35', stroke: '#111111', strokeThickness: 10,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(6200);
    this.tweens.add({
      targets: title,
      y: 105,
      alpha: 0,
      delay: 750,
      duration: 450,
      onComplete: () => title.destroy(),
    });
    this.cameras.main.flash(150, 255, 145, 40, false);
  }

  playTacoPowerCutsceneV16() {
    this._tacoCutscenePlayingV16 = true;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      this._tacoCutscenePlayingV16 = false;
      this.cameras.main.flash(160, 255, 205, 45, false);
    };

    this.tacoOverlayV20 = createHtmlVideoOverlayV20({
      source: TACO_PRESENTATION_V20.videoSource,
      sourceWidth: TACO_PRESENTATION_V20.sourceWidth,
      sourceHeight: TACO_PRESENTATION_V20.sourceHeight,
      muted: false,
      onFinish: finish,
    });
    this.time.delayedCall(3000, () => this.tacoOverlayV20?.finish());
    this.events.once('shutdown', () => this.tacoOverlayV20?.finish());
  }
}


