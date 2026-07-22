import BootSceneNewestV15 from './BootSceneNewestV15.js';

export default class BootSceneNewestV16 extends BootSceneNewestV15 {
  preload() {
    super.preload();
    this.load.video(
      'loading_page_v16',
      'assets/loading/loading_page_source_v16.mp4',
      true,
    );
    this.load.video(
      'taco_powerup_cutscene_v16',
      'assets/powerups/taco_powerup_cutscene_v16.mp4',
      false,
    );
  }
}
