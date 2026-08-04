// Background music for the campaign: one looping theme for the intro and
// normal play, a second for boss arenas. Scenes call play('game'|'boss') and
// this keeps exactly one track running. The on/off choice persists across
// sessions, and playback waits for the browser's audio unlock when needed.

const STORAGE_KEY = 'wildcards.music.v25';

export const MUSIC_TRACKS_V25 = {
  game: { key: 'music_game_v25', volume: 0.5 },
  boss: { key: 'music_boss_v25', volume: 0.55 },
};

function readStoredEnabled() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw === null ? true : raw === 'on';
  } catch {
    return true;
  }
}

function writeStoredEnabled(enabled) {
  try {
    window.localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
  } catch {
    // Private-mode browsers can refuse storage; the toggle still works in-session.
  }
}

class MusicServiceV25 {
  constructor() {
    this.enabled = readStoredEnabled();
    this.requested = null; // track name the game currently wants
    this.sounds = new Map();
    this.manager = null;
    this.listeners = new Set();
  }

  // Bind to a scene's (globally shared) sound manager and build the tracks once.
  attach(scene) {
    this.manager = scene.sound;
    for (const [name, track] of Object.entries(MUSIC_TRACKS_V25)) {
      if (this.sounds.has(name) || !scene.cache.audio.exists(track.key)) continue;
      this.sounds.set(name, scene.sound.add(track.key, { loop: true, volume: track.volume }));
    }
  }

  play(name) {
    this.requested = name;
    if (this.enabled) this.startRequested();
  }

  startRequested() {
    const name = this.requested;
    const target = this.sounds.get(name);
    if (!this.manager || !target) return;

    for (const [other, sound] of this.sounds) {
      if (other !== name && sound.isPlaying) sound.stop();
    }

    // Browsers block audio until the player interacts; queue until unlocked.
    if (this.manager.locked) {
      this.manager.once('unlocked', () => {
        if (this.enabled && this.requested === name && !target.isPlaying) target.play();
      });
      return;
    }
    if (!target.isPlaying) target.play();
  }

  stopAll() {
    for (const sound of this.sounds.values()) if (sound.isPlaying) sound.stop();
  }

  // Drop the music under a super move so the fighter's signature sound cuts
  // through, then bring it straight back.
  duck(factor = 0.3) {
    for (const [name, sound] of this.sounds) {
      const track = MUSIC_TRACKS_V25[name];
      if (track) sound.setVolume(track.volume * factor);
    }
  }

  unduck() {
    for (const [name, sound] of this.sounds) {
      const track = MUSIC_TRACKS_V25[name];
      if (track) sound.setVolume(track.volume);
    }
  }

  // Used by the in-game pause screen, which resumes the same track mid-bar
  // rather than restarting it.
  pause() {
    for (const sound of this.sounds.values()) if (sound.isPlaying) sound.pause();
  }

  resume() {
    if (!this.enabled) return;
    for (const sound of this.sounds.values()) if (sound.isPaused) sound.resume();
  }

  setEnabled(enabled) {
    if (this.enabled === enabled) return;
    this.enabled = enabled;
    writeStoredEnabled(enabled);
    if (enabled) this.startRequested();
    else this.stopAll();
    for (const listener of this.listeners) listener(enabled);
  }

  toggle() {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  // Calls back immediately with the current state, then on every change.
  subscribe(listener) {
    this.listeners.add(listener);
    listener(this.enabled);
    return () => this.listeners.delete(listener);
  }
}

export const musicServiceV25 = new MusicServiceV25();
