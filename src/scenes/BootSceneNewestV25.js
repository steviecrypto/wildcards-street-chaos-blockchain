import { PLAYER_DEFINITIONS_V7 } from './BootSceneNewestV7.js';
import BootSceneNewestV20 from './BootSceneNewestV20.js';
import { V25_FIGHTERS, v25AtlasKey } from '../entities/PlayerSmoothV25.js';

// Loads the upgraded V25 fighter sheets (idle/walk/punch/kick/jump/hurt/down/
// getup) for all four Wildcards and registers their animations, reusing the
// shared V7 timing definitions so every fighter plays identically.
export default class BootSceneNewestV25 extends BootSceneNewestV20 {
  preload() {
    super.preload();
    for (const fighter of V25_FIGHTERS) {
      const key = v25AtlasKey(fighter);
      this.load.atlas(key, `assets/sprites/${key}.png`, `assets/sprites/${key}.json`);
    }
  }

  create() {
    for (const fighter of V25_FIGHTERS) {
      const atlasKey = v25AtlasKey(fighter);
      for (const [name, definition] of Object.entries(PLAYER_DEFINITIONS_V7)) {
        this.anims.create({
          key: `${atlasKey}/${name}`,
          frames: definition.names.map((frame, index) => ({
            key: atlasKey,
            frame,
            duration: definition.durations?.[index] ?? 0,
          })),
          frameRate: definition.frameRate ?? 9,
          repeat: definition.repeat ?? 0,
        });
      }
    }
    super.create();
  }
}
