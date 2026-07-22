import BootSceneNewestV7, { PLAYER_DEFINITIONS_V7 } from './BootSceneNewestV7.js';
import { WETGUY_ATLAS_V8 } from '../entities/PlayerSmoothV8.js';

export default class BootSceneNewestV8 extends BootSceneNewestV7 {
  preload() {
    super.preload();
    this.load.atlas(
      WETGUY_ATLAS_V8,
      'assets/sprites/wetguy_player_v8_clean_atlas.png',
      'assets/sprites/wetguy_player_v8_clean_atlas.json',
    );
  }

  create() {
    for (const [name, definition] of Object.entries(PLAYER_DEFINITIONS_V7)) {
      this.anims.create({
        key: `${WETGUY_ATLAS_V8}/${name}`,
        frames: definition.names.map((frame, index) => ({
          key: WETGUY_ATLAS_V8,
          frame,
          duration: definition.durations?.[index] ?? 0,
        })),
        frameRate: name === 'walk' ? 9 : (definition.frameRate ?? 9),
        repeat: definition.repeat ?? 0,
      });
    }
    super.create();
  }
}
