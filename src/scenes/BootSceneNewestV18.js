import BootSceneNewestV16 from './BootSceneNewestV16.js';

export default class BootSceneNewestV18 extends BootSceneNewestV16 {
  preload() {
    super.preload();
    this.load.image('taco_powerup_v18', 'assets/powerups/taco_powerup_v18.png');
  }
}

