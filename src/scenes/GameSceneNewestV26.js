import { GAME_H, GAME_W } from '../constants.js';
import { musicServiceV25 } from '../audio/MusicServiceV25.js';
import { soundServiceV26 } from '../audio/SoundServiceV26.js';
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

export default class GameSceneNewestV26 extends GameSceneNewestV25 {
  create(data = {}) {
    super.create(data);
    Object.setPrototypeOf(this.player, PlayerV26.prototype);
    this.player.victoryPoseV26 = false;
    // The player builds its own keyboard/gamepad controls; wrap them so the
    // on-screen pad feeds the same input each frame.
    this.player.controls = new PlayerControlsV26(this.player.controls);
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
      this.showPauseOverlayV26();
    } else {
      musicServiceV25.resume();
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
