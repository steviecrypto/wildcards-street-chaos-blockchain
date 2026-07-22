import BootSceneNewestV11 from './BootSceneNewestV11.js';
import { HEMI_ATLAS_V10 } from '../entities/PlayerSmoothV10.js';

export default class BootSceneNewestV12 extends BootSceneNewestV11 {
  create() {
    this.anims.create({
      key: `${HEMI_ATLAS_V10}/super`,
      frames: [
        { key: HEMI_ATLAS_V10, frame: 'idle_0', duration: 180 },
        { key: HEMI_ATLAS_V10, frame: 'punch3_0', duration: 220 },
        { key: HEMI_ATLAS_V10, frame: 'punch3_1', duration: 350 },
        { key: HEMI_ATLAS_V10, frame: 'idle_3', duration: 350 },
      ],
      repeat: 0,
    });
    super.create();
  }
}
