import Phaser from 'phaser';
import { GAME_W, GAME_H } from '../constants.js';
import manifest from '../../assets/manifest.json';

const EXTRA_IMAGES_V2 = {
  bg_toronto_v2: 'assets/backgrounds/toronto_v2.jpg',
  bg_mayor_office_v2: 'assets/backgrounds/mayor_office_v2.jpg',
  bg_nyse_v2: 'assets/backgrounds/nyse_v2.jpg',
  bg_vegas_strip_v2: 'assets/backgrounds/vegas_strip_v2.jpg',
  bg_caesars_palace_v2: 'assets/backgrounds/caesars_palace_v2.jpg',
};

const EXTRA_ATLASES_V2 = {
  mayor_doucette_v2: ['assets/sprites/mayor_doucette_v2.png', 'assets/sprites/mayor_doucette_v2.json'],
  bully_boss_v2: ['assets/sprites/bully_boss_v2.png', 'assets/sprites/bully_boss_v2.json'],
  wetguy_movement_v2: ['assets/sprites/wetguy_movement_v2.png', 'assets/sprites/wetguy_movement_v2.json'],
  gully_movement_v2: ['assets/sprites/gully_movement_v2.png', 'assets/sprites/gully_movement_v2.json'],
  hemi_movement_v2: ['assets/sprites/hemi_movement_v2.png', 'assets/sprites/hemi_movement_v2.json'],
  mrstevie_movement_v2: ['assets/sprites/mrstevie_movement_v2.png', 'assets/sprites/mrstevie_movement_v2.json'],
  nyse_boss_v2: ['assets/sprites/nyse_boss_v2.png', 'assets/sprites/nyse_boss_v2.json'],
  vegas_boss_v2: ['assets/sprites/vegas_boss_v2.png', 'assets/sprites/vegas_boss_v2.json'],
};

export default class BootSceneTorontoV2 extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    const bar = this.add.rectangle(GAME_W / 2, GAME_H / 2, 4, 24, 0xff8800);
    this.load.on('progress', (v) => bar.setSize(600 * v, 24));
    this.load.on('loaderror', (file) => {
      this.add.text(GAME_W / 2, GAME_H / 2 + 60, `ASSET FAILED: ${file.key}`, {
        fontFamily: 'monospace', fontSize: 24, color: '#f00',
      }).setOrigin(0.5);
    });
    for (const [key, url] of Object.entries({ ...manifest.images, ...EXTRA_IMAGES_V2 })) {
      this.load.image(key, url);
    }
    for (const [key, [png, json]] of Object.entries({ ...manifest.atlases, ...EXTRA_ATLASES_V2 })) {
      this.load.atlas(key, png, json);
    }
  }

  create() {
    const atlasKeys = [...Object.keys(manifest.atlases), ...Object.keys(EXTRA_ATLASES_V2)];
    for (const atlasKey of atlasKeys) {
      const names = this.textures.get(atlasKey).getFrameNames();
      const groups = {};
      for (const n of names) {
        const m = n.match(/^(.+)_(\d+)$/);
        const group = m ? m[1] : n;
        (groups[group] ??= []).push(n);
      }
      for (const [anim, frames] of Object.entries(groups)) {
        this.anims.create({
          key: `${atlasKey}/${anim}`,
          frames: frames.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
            .map((frame) => ({ key: atlasKey, frame })),
          frameRate: anim === 'walk' ? 7 : anim === 'super' ? 12 : 9,
          repeat: anim === 'idle' || anim === 'walk' || anim === 'super' ? -1 : 0,
        });
      }
    }
    this.scene.start('Title');
  }
}
