import { MUSIC_TRACKS_V25 } from '../audio/MusicServiceV25.js';
import { PLAYER_DEFINITIONS_V7 } from './BootSceneNewestV7.js';
import { MRSTEVIE_V25_ATLAS } from '../entities/PlayerMrStevieV25.js';
import BootSceneNewestV20 from './BootSceneNewestV20.js';

// MrStevie's kick uses a chambered knee (kick_0) then the full extension
// (kick_1); it connects at ~110ms, so reach the extension fast.
const MRSTEVIE_KICK_DURATIONS = [70, 270];

export default class BootSceneNewestV25 extends BootSceneNewestV20 {
  preload() {
    super.preload();
    this.load.audio(MUSIC_TRACKS_V25.game.key, 'assets/audio/game-theme.mp3');
    this.load.audio(MUSIC_TRACKS_V25.boss.key, 'assets/audio/boss-theme.mp3');
    // MrStevie's upgraded fighter sheet. Other Wildcards are unchanged.
    this.load.atlas(
      MRSTEVIE_V25_ATLAS,
      `assets/sprites/${MRSTEVIE_V25_ATLAS}.png`,
      `assets/sprites/${MRSTEVIE_V25_ATLAS}.json`,
    );
  }

  create() {
    super.create();
    this.registerMrStevieV25Anims();
    this.retireBaseMrStevieAnims();
  }

  registerMrStevieV25Anims() {
    if (!this.textures.exists(MRSTEVIE_V25_ATLAS)) return;
    for (const [name, definition] of Object.entries(PLAYER_DEFINITIONS_V7)) {
      const key = `${MRSTEVIE_V25_ATLAS}/${name}`;
      if (this.anims.exists(key)) continue;
      const durations = name === 'kick' ? MRSTEVIE_KICK_DURATIONS : definition.durations;
      this.anims.create({
        key,
        frames: definition.names.map((frame, index) => ({
          key: MRSTEVIE_V25_ATLAS,
          frame,
          duration: durations?.[index] ?? 0,
        })),
        frameRate: definition.frameRate ?? 9,
        repeat: definition.repeat ?? 0,
      });
    }
  }

  // The old mrstevie/* and mrstevie_movement_v2/* animations make the base
  // render chain play a competing animation every frame, restarting our v25
  // atlas (which pinned the kick on its first frame). Removing them leaves
  // PlayerMrStevieV25 as the sole animation controller for MrStevie. His super
  // (mrstevie_smoke_super_v7_atlas) is untouched, and no other character or
  // scene uses these player-only animations.
  retireBaseMrStevieAnims() {
    for (const name of Object.keys(PLAYER_DEFINITIONS_V7)) {
      this.anims.remove(`mrstevie/${name}`);
    }
    this.anims.remove('mrstevie_movement_v2/idle');
    this.anims.remove('mrstevie_movement_v2/walk');
  }
}
