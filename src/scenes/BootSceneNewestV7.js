import BootSceneNewestV6 from './BootSceneNewestV6.js';

const PLAYER_ATLASES_V7 = ['wetguy', 'gully', 'hemi'];

const PLAYER_DEFINITIONS_V7 = {
  idle: { names: ['idle_0', 'idle_1', 'idle_2', 'idle_3'], frameRate: 5, repeat: -1 },
  walk: { names: ['walk_0', 'walk_1', 'walk_2', 'walk_3', 'walk_4', 'walk_5'], frameRate: 10, repeat: -1 },
  punch1: { names: ['punch1_0', 'punch1_1'], durations: [110, 130] },
  punch2: { names: ['punch2_0', 'punch2_1'], durations: [115, 145] },
  punch3: { names: ['punch3_0', 'punch3_1'], durations: [140, 180] },
  kick: { names: ['kick_0', 'kick_1'], durations: [145, 195] },
  jump: { names: ['jump_0'] },
  jumpkick: { names: ['jumpkick_0'] },
  hurt: { names: ['hurt_0', 'hurt_1'], durations: [145, 175] },
  down: { names: ['down_0'] },
  getup: { names: ['getup_0'] },
};

function createAnimation(scene, atlasKey, name, definition) {
  scene.anims.create({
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

export default class BootSceneNewestV7 extends BootSceneNewestV6 {
  preload() {
    super.preload();
    for (const fighter of PLAYER_ATLASES_V7) {
      const key = `${fighter}_player_v7_fixed_atlas`;
      this.load.atlas(
        key,
        `assets/sprites/${key}.png`,
        `assets/sprites/${key}.json`,
      );
    }
    this.load.atlas(
      'mrstevie_smoke_super_v7_atlas',
      'assets/sprites/mrstevie_smoke_super_v7_atlas.png',
      'assets/sprites/mrstevie_smoke_super_v7_atlas.json',
    );
  }

  create() {
    for (const fighter of PLAYER_ATLASES_V7) {
      const atlasKey = `${fighter}_player_v7_fixed_atlas`;
      for (const [name, definition] of Object.entries(PLAYER_DEFINITIONS_V7)) {
        createAnimation(this, atlasKey, name, definition);
      }
    }
    createAnimation(this, 'mrstevie_smoke_super_v7_atlas', 'super', {
      names: ['super_0', 'super_1', 'super_2', 'super_3', 'super_4', 'super_5'],
      durations: [170, 210, 250, 180, 260, 330],
    });
    super.create();
  }
}

export { PLAYER_ATLASES_V7, PLAYER_DEFINITIONS_V7 };
