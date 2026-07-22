import BootSceneNewestV14 from './BootSceneNewestV14.js';

export default class BootSceneNewestV15 extends BootSceneNewestV14 {
  preload() {
    super.preload();
    this.load.image('taco_powerup_v15', 'assets/powerups/taco_powerup_v15.png');
  }
}

