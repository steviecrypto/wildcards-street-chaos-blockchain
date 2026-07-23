import { musicServiceV25 } from '../audio/MusicServiceV25.js';
import GameSceneNewestV23 from './GameSceneNewestV23.js';

// Boss arenas (the final section of each level) swap the campaign theme for
// the boss theme; every other section plays the normal game theme.
export default class GameSceneNewestV25 extends GameSceneNewestV23 {
  create(data = {}) {
    super.create(data);
    musicServiceV25.attach(this);
    this.musicTrackV25 = null;
    this.syncMusicV25();
  }

  spawnWave() {
    super.spawnWave();
    this.syncMusicV25();
  }

  syncMusicV25() {
    const section = this.stage?.sections?.[this.progress?.section];
    const track = section?.bossArena ? 'boss' : 'game';
    if (track === this.musicTrackV25) return;
    this.musicTrackV25 = track;
    musicServiceV25.play(track);
  }
}
