import BootSceneNewestV12 from './BootSceneNewestV12.js';
import { PLAYER_DEFINITIONS_V7 } from './BootSceneNewestV7.js';
import { HEMI_ATLAS_V13 } from '../entities/PlayerSmoothV13.js';

export default class BootSceneNewestV13 extends BootSceneNewestV12 {
  preload() {
    super.preload();
    this.load.atlas(
      HEMI_ATLAS_V13,
      'assets/sprites/hemi_player_v10_clean_atlas.png',
      'assets/sprites/hemi_player_v10_clean_atlas.json',
    );
  }

  create() {
    for (const [name, definition] of Object.entries(PLAYER_DEFINITIONS_V7)) {
      this.anims.create({
        key: `${HEMI_ATLAS_V13}/${name}`,
        frames: definition.names.map((frame, index) => ({
          key: HEMI_ATLAS_V13,
          frame,
          duration: definition.durations?.[index] ?? 0,
        })),
        frameRate: name === 'walk' ? 9 : (definition.frameRate ?? 9),
        repeat: definition.repeat ?? 0,
      });
    }
    this.anims.create({
      key: `${HEMI_ATLAS_V13}/super`,
      frames: [
        { key: HEMI_ATLAS_V13, frame: 'idle_0', duration: 180 },
        { key: HEMI_ATLAS_V13, frame: 'punch3_0', duration: 220 },
        { key: HEMI_ATLAS_V13, frame: 'punch3_1', duration: 350 },
        { key: HEMI_ATLAS_V13, frame: 'idle_3', duration: 350 },
      ],
      repeat: 0,
    });
    super.create();
  }
}
