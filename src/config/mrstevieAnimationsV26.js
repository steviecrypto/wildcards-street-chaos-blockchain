export const MRSTEVIE_ATLAS_V26 = 'mrstevie_player_v26_atlas';

// Timings match the existing combat state machine: punch1 240ms, punch2
// 260ms, punch3 320ms, kick 340ms, and hurt 320ms.  This prevents an attack
// pose from snapping back before its hit window completes.
export const MRSTEVIE_ANIMATIONS_V26 = Object.freeze({
  idle: {
    names: ['idle_0', 'idle_1', 'idle_2', 'idle_3'],
    frameRate: 5,
    repeat: -1,
  },
  walk: {
    names: [
      'walk_0', 'walk_1', 'walk_2', 'walk_3',
      'walk_4', 'walk_5', 'walk_6',
    ],
    frameRate: 10,
    repeat: -1,
  },
  punch1: {
    names: ['punch1_0', 'punch1_1'],
    durations: [90, 150],
  },
  punch2: {
    names: ['punch2_0', 'punch2_1'],
    durations: [105, 155],
  },
  punch3: {
    names: ['punch3_0', 'punch3_1'],
    durations: [135, 185],
  },
  kick: {
    names: ['kick_0', 'kick_1'],
    durations: [130, 210],
  },
  jump: { names: ['jump_0'] },
  jumpkick: { names: ['jumpkick_0'] },
  hurt: {
    names: ['hurt_0', 'hurt_1'],
    durations: [135, 185],
  },
  down: { names: ['down_0'] },
  getup: { names: ['getup_0'] },
});

