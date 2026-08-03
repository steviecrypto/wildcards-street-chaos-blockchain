import { SFX_V26 } from '../audio/SoundServiceV26.js';
import BootSceneNewestV25 from './BootSceneNewestV25.js';

export default class BootSceneNewestV26 extends BootSceneNewestV25 {
  preload() {
    super.preload();
    for (const sfx of Object.values(SFX_V26)) {
      sfx.keys.forEach((key, index) => {
        this.load.audio(key, `assets/audio/${sfx.files[index]}`);
      });
    }
  }
}
