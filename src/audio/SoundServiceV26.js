import { musicServiceV25 } from './MusicServiceV25.js';

// One-shot combat sound effects. These follow the same on/off switch as the
// music, so the single toggle mutes the whole game.

export const SFX_V26 = {
  punch: { key: 'sfx_punch_v26', file: 'sfx-punch.wav', volume: 0.5 },
  kick: { key: 'sfx_kick_v26', file: 'sfx-kick.wav', volume: 0.55 },
  hit: { key: 'sfx_hit_v26', file: 'sfx-hit.wav', volume: 0.45 },
  pause: { key: 'sfx_pause_v26', file: 'sfx-pause.wav', volume: 0.4 },
};

class SoundServiceV26 {
  constructor() {
    this.manager = null;
  }

  attach(scene) {
    this.manager = scene.sound;
  }

  play(name) {
    const sfx = SFX_V26[name];
    // Browsers block audio until the first interaction; skip rather than queue,
    // since a stale swing sound arriving later would be worse than silence.
    if (!sfx || !this.manager || this.manager.locked || !musicServiceV25.enabled) return;
    this.manager.play(sfx.key, { volume: sfx.volume });
  }
}

export const soundServiceV26 = new SoundServiceV26();
