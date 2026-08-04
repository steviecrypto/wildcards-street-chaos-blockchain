import { musicServiceV25 } from './MusicServiceV25.js';

// One-shot combat sound effects. These follow the same on/off switch as the
// music, so the single toggle mutes the whole game.
//
// Punches, kicks and impacts have several recorded variants. Playing them in
// rotation stops a three-hit combo from firing the identical sample three
// times, which is what made the old single-sample version sound flat.

const variants = (prefix, count, file, volume) => ({
  keys: Array.from({ length: count }, (_, i) => `${prefix}_${i + 1}_v26`),
  files: Array.from({ length: count }, (_, i) => `${file}-${i + 1}.wav`),
  volume,
});

// One signature sound per fighter, played when their super fires.
const superSfx = (character) => ({
  keys: [`sfx_super_${character}_v26`],
  files: [`super-${character}.mp3`],
  volume: 0.8,
});

export const SUPER_CHARACTERS_V26 = ['wetguy', 'gully', 'mrstevie', 'hemi'];

export const SFX_V26 = {
  punch: variants('sfx_punch', 3, 'sfx-punch', 0.55),
  kick: variants('sfx_kick', 2, 'sfx-kick', 0.6),
  hit: variants('sfx_hit', 2, 'sfx-hit', 0.5),
  pause: { keys: ['sfx_pause_v26'], files: ['sfx-pause.wav'], volume: 0.4 },
  ...Object.fromEntries(SUPER_CHARACTERS_V26.map((c) => [`super_${c}`, superSfx(c)])),
};

class SoundServiceV26 {
  constructor() {
    this.manager = null;
    this.nextVariant = new Map();
  }

  attach(scene) {
    this.manager = scene.sound;
  }

  // Round-robin rather than random: guarantees consecutive hits differ.
  pickKey(name, sfx) {
    if (sfx.keys.length === 1) return sfx.keys[0];
    const index = this.nextVariant.get(name) ?? 0;
    this.nextVariant.set(name, (index + 1) % sfx.keys.length);
    return sfx.keys[index];
  }

  // A super is a one-off signature sound, so cut any still-ringing previous
  // one rather than letting two overlap.
  playSuper(character) {
    const name = `super_${character}`;
    if (!SFX_V26[name]) return;
    this.stopSupers();
    this.play(name);
  }

  stopSupers() {
    if (!this.manager) return;
    for (const character of SUPER_CHARACTERS_V26) {
      for (const key of SFX_V26[`super_${character}`].keys) {
        this.manager.getAll?.(key)?.forEach((sound) => sound.stop());
      }
    }
  }

  play(name) {
    const sfx = SFX_V26[name];
    // Browsers block audio until the first interaction; skip rather than queue,
    // since a stale swing sound arriving later would be worse than silence.
    if (!sfx || !this.manager || this.manager.locked || !musicServiceV25.enabled) return;
    const key = this.pickKey(name, sfx);
    if (this.manager.get?.(key) || this.manager.game?.cache?.audio?.exists?.(key)) {
      this.manager.play(key, { volume: sfx.volume });
    }
  }
}

export const soundServiceV26 = new SoundServiceV26();
