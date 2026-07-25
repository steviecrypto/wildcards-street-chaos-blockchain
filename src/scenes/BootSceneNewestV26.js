import {
  MRSTEVIE_ANIMATIONS_V26,
  MRSTEVIE_ATLAS_V26,
} from '../config/mrstevieAnimationsV26.js';
import BootSceneNewestV25 from './BootSceneNewestV25.js';

function createMrStevieAnimationV26(scene, name, definition) {
  const key = `${MRSTEVIE_ATLAS_V26}/${name}`;
  if (scene.anims.exists(key)) return;
  scene.anims.create({
    key,
    frames: definition.names.map((frame, index) => ({
      key: MRSTEVIE_ATLAS_V26,
      frame,
      duration: definition.durations?.[index] ?? 0,
    })),
    frameRate: definition.frameRate ?? 9,
    repeat: definition.repeat ?? 0,
  });
}

export default class BootSceneNewestV26 extends BootSceneNewestV25 {
  preload() {
    super.preload();
    this.load.atlas(
      MRSTEVIE_ATLAS_V26,
      'assets/sprites/mrstevie_player_v26_atlas.png',
      'assets/sprites/mrstevie_player_v26_atlas.json',
    );
  }

  create() {
    for (const [name, definition] of Object.entries(MRSTEVIE_ANIMATIONS_V26)) {
      createMrStevieAnimationV26(this, name, definition);
    }
    super.create();
  }
}

