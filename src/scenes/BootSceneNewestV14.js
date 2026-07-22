import BootSceneNewestV13 from './BootSceneNewestV13.js';

const CAMPAIGN_BACKGROUNDS_V14 = {
  bg_pier_flow_v14: 'assets/backgrounds/pier_flow_v14.jpg',
  bg_toronto_mayor_flow_v14: 'assets/backgrounds/toronto_mayor_flow_v14.jpg',
  bg_nyse_flow_v14: 'assets/backgrounds/nyse_flow_v14.jpg',
  bg_vegas_caesars_flow_v14: 'assets/backgrounds/vegas_caesars_flow_v14.jpg',
};

export default class BootSceneNewestV14 extends BootSceneNewestV13 {
  preload() {
    super.preload();
    for (const [key, path] of Object.entries(CAMPAIGN_BACKGROUNDS_V14)) {
      this.load.image(key, path);
    }
  }
}

export { CAMPAIGN_BACKGROUNDS_V14 };

