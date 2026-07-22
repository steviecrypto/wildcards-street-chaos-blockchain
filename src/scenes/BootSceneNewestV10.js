import BootSceneNewestV9 from './BootSceneNewestV9.js';
import { PLAYER_DEFINITIONS_V7 } from './BootSceneNewestV7.js';
import { GULLY_ATLAS_V10, HEMI_ATLAS_V10 } from '../entities/PlayerSmoothV10.js';

const V10_FIGHTERS = [
  { key: 'gully', atlas: GULLY_ATLAS_V10, reverseWalk: false },
  { key: 'hemi', atlas: HEMI_ATLAS_V10, reverseWalk: true },
];

export default class BootSceneNewestV10 extends BootSceneNewestV9 {
  preload() {
    super.preload();
    for (const fighter of V10_FIGHTERS) {
      this.load.atlas(
        fighter.atlas,
        `assets/sprites/${fighter.atlas}.png`,
        `assets/sprites/${fighter.atlas}.json`,
      );
    }
  }

  create() {
    for (const fighter of V10_FIGHTERS) {
      for (const [name, definition] of Object.entries(PLAYER_DEFINITIONS_V7)) {
        const names = fighter.reverseWalk && name === 'walk'
          ? [...definition.names].reverse()
          : definition.names;
        this.anims.create({
          key: `${fighter.atlas}/${name}`,
          frames: names.map((frame, index) => ({
            key: fighter.atlas,
            frame,
            duration: definition.durations?.[index] ?? 0,
          })),
          frameRate: name === 'walk' ? 9 : (definition.frameRate ?? 9),
          repeat: definition.repeat ?? 0,
        });
      }
    }
    super.create();
  }
}

export { V10_FIGHTERS };
