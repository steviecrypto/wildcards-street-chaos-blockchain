import { GAME_H, GAME_W } from '../constants.js';
import { musicServiceV25 } from '../audio/MusicServiceV25.js';
import { soundServiceV26 } from '../audio/SoundServiceV26.js';
import { TACO_PRESENTATION_V26 } from '../config/tacoPresentationV26.js';
import MiniHemiV26, { EXTRA_LIFESPAN_MS_V26 } from '../entities/MiniHemiV26.js';
import PlayerV26 from '../entities/PlayerV26.js';
import PlayerControlsV26 from '../input/PlayerControlsV26.js';
import { touchInputV26 } from '../input/TouchInputV26.js';
import GameSceneNewestV25 from './GameSceneNewestV25.js';

// Which swing sound each attack state uses. Combo punches all share the punch
// sample; the jump kick borrows the kick.
const ATTACK_SFX_V26 = {
  punch1: 'punch', punch2: 'punch', punch3: 'punch',
  kick: 'kick', jumpkick: 'kick',
};

// Nice Stems was expensive for what it did, so Gully pays less life for it.
// Other fighters keep the shared cost of 8.
const GULLY_SUPER_HP_COST_V26 = 4;

export default class GameSceneNewestV26 extends GameSceneNewestV25 {
  create(data = {}) {
    super.create(data);
    Object.setPrototypeOf(this.player, PlayerV26.prototype);
    this.player.victoryPoseV26 = false;
    // The player builds its own keyboard/gamepad controls; wrap them so the
    // on-screen pad feeds the same input each frame.
    this.player.controls = new PlayerControlsV26(this.player.controls);
    if (this.player.key === 'gully') this.player.superHpCostV26 = GULLY_SUPER_HP_COST_V26;
    soundServiceV26.attach(this);

    this.pausedV26 = false;
    this.pauseLayerV26 = null;
    this._lastAttackStateV26 = null;

    const togglePause = () => this.togglePauseV26();
    this.input.keyboard.on('keydown-ESC', togglePause);
    this.input.keyboard.on('keydown-P', togglePause);
    this.events.once('shutdown', () => {
      this.input.keyboard.off('keydown-ESC', togglePause);
      this.input.keyboard.off('keydown-P', togglePause);
      this.pauseLayerV26?.destroy();
      this.pauseLayerV26 = null;
    });
  }

  update(now, dtMs) {
    if (this.pausedV26) return; // freeze gameplay but keep the scene listening
    const before = this.player?.sm?.state;
    super.update(now, dtMs);
    this.playAttackSfxV26(before);
  }

  // A fresh attack shows up as a state change into one of the attack states,
  // so this fires once per swing rather than every frame it is held.
  playAttackSfxV26(previousState) {
    const state = this.player?.sm?.state;
    if (state === previousState) return;
    // Each fighter has their own super sound; everyone shares the swing sounds.
    if (state === 'super') {
      soundServiceV26.playSuper(this.player.key);
      return;
    }
    const sfx = ATTACK_SFX_V26[state];
    if (sfx) soundServiceV26.play(sfx);
  }

  // Impact sound: if resolving this frame's hits actually cost an enemy health,
  // the blow connected.
  resolvePendingHits(now) {
    const totalHp = () => this.enemies.reduce((sum, enemy) => sum + Math.max(0, enemy.hp ?? 0), 0);
    const before = totalHp();
    super.resolvePendingHits(now);
    if (totalHp() < before) soundServiceV26.play('hit');
  }

  togglePauseV26() {
    if (this.ending) return; // no pausing through the level-clear or game-over flow
    this.pausedV26 = !this.pausedV26;
    soundServiceV26.play('pause');

    if (this.pausedV26) {
      musicServiceV25.pause();
      // Drop any held direction so the player does not walk off on resume.
      touchInputV26.reset();
      // The countdown and the wave spawner are clock events, not update() work,
      // so freezing the flag alone left the timer running while paused.
      this.time.paused = true;
      this.tweens.pauseAll();
      this.showPauseOverlayV26();
    } else {
      musicServiceV25.resume();
      this.time.paused = false;
      this.tweens.resumeAll();
      this.pauseLayerV26?.destroy();
      this.pauseLayerV26 = null;
    }
    return this.pausedV26;
  }

  showPauseOverlayV26() {
    const layer = this.add.container(0, 0).setScrollFactor(0).setDepth(9500);
    layer.add(this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x000000, 0.62));
    layer.add(this.add.text(GAME_W / 2, GAME_H / 2 - 26, 'PAUSED', {
      fontFamily: 'monospace', fontSize: 72, fontStyle: 'bold',
      color: '#ffd23f', stroke: '#000000', strokeThickness: 10,
    }).setOrigin(0.5));
    layer.add(this.add.text(GAME_W / 2, GAME_H / 2 + 42, 'ESC OR P TO RESUME', {
      fontFamily: 'monospace', fontSize: 22, fontStyle: 'bold',
      color: '#ffffff', stroke: '#000000', strokeThickness: 6,
    }).setOrigin(0.5));
    this.pauseLayerV26 = layer;
  }

  // The swarm is built by the V20 scene; swap each mini onto the smarter
  // prototype so they spread out and brawl instead of walking as one mob.
  releaseMiniHemiSwarmV12(now) {
    super.releaseMiniHemiSwarmV12(now);
    for (const mini of this.miniHemisV12 ?? []) {
      Object.setPrototypeOf(mini, MiniHemiV26.prototype);
      mini.expiresAt += EXTRA_LIFESPAN_MS_V26;
    }
  }

  // Rebuilt rather than tweaked: the V20 version hard-codes every size, so the
  // marker has to be laid out again to shrink as one piece.
  installVisibleTacoV20(taco) {
    const t = TACO_PRESENTATION_V26;
    taco.sprite
      .setTexture(t.pickupTexture)
      .setScale(t.pickupScale)
      .setDepth(taco.y + 2);
    taco.glow.setDisplaySize(t.glowWidth, t.glowHeight).setAlpha(t.glowAlpha);
    taco.shadow.setDisplaySize(t.shadowWidth, t.shadowHeight);

    const beacon = this.add
      .rectangle(taco.x, taco.y + t.beaconOffsetY, t.beaconWidth, t.beaconHeight, 0xffd23f, 0.2)
      .setDepth(taco.y - 3)
      .setBlendMode('ADD');
    const ring = this.add
      .ellipse(taco.x, taco.y + t.ringOffsetY, t.ringWidth, t.ringHeight, 0xffd23f, 0)
      .setStrokeStyle(3, 0xffd23f, 0.85)
      .setDepth(taco.y + 1);
    const label = this.add.text(taco.x, taco.y + t.labelOffsetY, t.markerText, {
      fontFamily: 'monospace', fontSize: t.labelFontSize, fontStyle: 'bold',
      color: '#fff36b', stroke: '#5b1700', strokeThickness: 5,
    }).setOrigin(0.5).setDepth(taco.y + 3);

    const beaconTween = this.tweens.add({
      targets: [beacon, ring],
      alpha: { from: 0.2, to: 0.7 },
      scaleX: { from: 0.85, to: 1.1 },
      duration: 480,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
    });
    const labelTween = this.tweens.add({
      targets: label,
      y: taco.y + t.labelOffsetY - 8,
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

  stageClear() {
    if (this.ending) return;
    this.strikeVictoryPoseV26();
    super.stageClear();
  }

  strikeVictoryPoseV26() {
    const player = this.player;
    if (!player) return;
    player.victoryPoseV26 = true;
    player.vx = 0;
    player.vy = 0;
    // The scene stops updating once ending is set, so paint the pose now.
    player.render();
    this.cameras.main.flash(240, 255, 214, 92, false);
  }
}
