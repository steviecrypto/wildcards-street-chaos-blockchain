import { MUSIC_TRACKS_V25 } from '../audio/MusicServiceV25.js';
import BootSceneNewestV20 from './BootSceneNewestV20.js';

export default class BootSceneNewestV25 extends BootSceneNewestV20 {
  preload() {
    super.preload();
    this.load.audio(MUSIC_TRACKS_V25.game.key, 'assets/audio/game-theme.mp3');
    this.load.audio(MUSIC_TRACKS_V25.boss.key, 'assets/audio/boss-theme.mp3');
  }
}
