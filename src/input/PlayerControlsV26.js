import { touchInputV26 } from './TouchInputV26.js';

// Wraps the keyboard/gamepad controls and ORs in the on-screen pad, so touch,
// keys, and a gamepad all stay live at the same time.
export default class PlayerControlsV26 {
  constructor(base) {
    this.base = base;
  }

  read() {
    const input = this.base.read();
    const held = touchInputV26.direction;
    const pulses = touchInputV26.consumePulses();
    return {
      ...input,
      left: input.left || held.left,
      right: input.right || held.right,
      up: input.up || held.up,
      down: input.down || held.down,
      punch: input.punch || pulses.has('punch'),
      jump: input.jump || pulses.has('jump'),
      kick: input.kick || pulses.has('kick'),
      super: input.super || pulses.has('super'),
    };
  }
}
