import { GAME_H } from '../constants.js';
import { createMusicToggleV25 } from '../ui/MusicToggleV25.js';
import HudSceneNewestV23 from './HudSceneNewestV23.js';

export default class HudSceneNewestV25 extends HudSceneNewestV23 {
  create(data) {
    super.create(data);
    // Bottom-left: the top bar and the bottom-right controls line are taken.
    createMusicToggleV25(this, 14, GAME_H - 12);
  }
}
