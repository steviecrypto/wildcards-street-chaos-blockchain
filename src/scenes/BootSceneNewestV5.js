import BootSceneTorontoV3 from './BootSceneTorontoV3.js';

const ATLAS_KEY = 'bully_miniboss_v5';

const DEFINITIONS = {
  idle: { names: ['idle_0', 'idle_1', 'idle_2', 'idle_3'], frameRate: 4, repeat: -1 },
  walk: { names: ['walk_0', 'walk_1', 'walk_2', 'walk_3', 'walk_4', 'walk_5'], frameRate: 10, repeat: -1 },
  charge: { names: ['charge_0', 'charge_1', 'charge_2', 'charge_3'], durations: [150, 150, 155, 245] },
  attack: { names: ['attack_0', 'attack_1'], durations: [330, 230] },
  headbutt: { names: ['headbutt_0', 'headbutt_1'], durations: [300, 200] },
  block: { names: ['block_0'] },
  hurt: { names: ['hurt_0', 'hurt_1'], durations: [155, 165] },
  down: { names: ['down_0'] },
  getup: { names: ['getup_0'] },
  victory: { names: ['victory_0'] },
};

export default class BootSceneNewestV5 extends BootSceneTorontoV3 {
  preload() {
    super.preload();
    this.load.atlas(
      ATLAS_KEY,
      'assets/sprites/bully_miniboss_v5.png',
      'assets/sprites/bully_miniboss_v5.json',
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
