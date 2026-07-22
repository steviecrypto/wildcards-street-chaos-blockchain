import BootSceneNewestV10 from './BootSceneNewestV10.js';
import { GULLY_NICE_STEMS_ATLAS_V11 } from '../entities/PlayerSmoothV11.js';

export default class BootSceneNewestV11 extends BootSceneNewestV10 {
  preload() {
    super.preload();
    this.load.atlas(
      GULLY_NICE_STEMS_ATLAS_V11,
      'assets/sprites/gully_nice_stems_v11_atlas.png',
      'assets/sprites/gully_nice_stems_v11_atlas.json',
    );
  }

  create() {
    const durations = [120, 120, 120, 110, 120, 120, 170, 220];
    this.anims.create({
      key: `${GULLY_NICE_STEMS_ATLAS_V11}/super`,
      frames: durations.map((duration, index) => ({
        key: GULLY_NICE_STEMS_ATLAS_V11,
        frame: `super_${index}`,
        duration,
      })),
      repeat: 0,
    });
    super.create();
  }
}
