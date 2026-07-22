import BootSceneNewestV5 from './BootSceneNewestV5.js';

const ATLAS_KEY = 'school_thug_regular_v6';

const DEFINITIONS = {
  idle: { names: ['idle_0', 'idle_1', 'idle_2', 'idle_3'], frameRate: 4, repeat: -1 },
  walk: { names: ['walk_0', 'walk_1', 'walk_2', 'walk_3', 'walk_4', 'walk_5'], frameRate: 10, repeat: -1 },
  attack: {
    names: ['attack_0', 'attack_1', 'attack_2', 'attack_3', 'attack_4'],
    durations: [120, 120, 100, 120, 140],
  },
  hurt: { names: ['hurt_0', 'hurt_1'], durations: [150, 170] },
  // down_0 contains a separated concept-art pose, so gameplay deliberately
  // uses the clean final grounded pose down_1.
  down: { names: ['down_1'] },
  getup: { names: ['getup_0', 'getup_1', 'getup_2'], durations: [150, 130, 120] },
  block: { names: ['block_0', 'block_1'], frameRate: 6 },
};

export default class BootSceneNewestV6 extends BootSceneNewestV5 {
  preload() {
    super.preload();
    this.load.atlas(
      ATLAS_KEY,
      'assets/sprites/school_thug_regular_v6.png',
      'assets/sprites/school_thug_regular_v6.json',
    );
  }

  create() {
    for (const [name, definition] of Object.entries(DEFINITIONS)) {
      this.anims.create({
        key: `${ATLAS_KEY}/${name}`,
        frames: definition.names.map((frame, index) => ({
          key: ATLAS_KEY,
          frame,
          duration: definition.durations?.[index] ?? 0,
        })),
        frameRate: definition.frameRate ?? 8,
        repeat: definition.repeat ?? 0,
      });
    }
    super.create();
  }
}
