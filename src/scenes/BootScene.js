import Phaser from 'phaser';
import { GAME_W, GAME_H } from '../constants.js';
import manifest from '../../assets/manifest.json';

export default class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    const bar = this.add.rectangle(GAME_W / 2, GAME_H / 2, 4, 24, 0xff8800);
    this.load.on('progress', (v) => bar.setSize(600 * v, 24));
    this.load.on('loaderror', (file) => {
      this.add.text(GAME_W / 2, GAME_H / 2 + 60, `ASSET FAILED: ${file.key}`, {
        fontFamily: 'monospace', fontSize: 24, color: '#f00',
      }).setOrigin(0.5);
    });
    for (const [key, url] of Object.entries(manifest.images)) this.load.image(key, url);
    for (const [key, [png, json]] of Object.entries(manifest.atlases)) this.load.atlas(key, png, json);
  }

  create() {
    // Build animations from atlas frame names: "<anim>_<i>" → anim key "<atlas>/<anim>".
    for (const atlasKey of Object.keys(manifest.atlases)) {
      const names = this.textures.get(atlasKey).getFrameNames();
      const groups = {};
      for (const n of names) {
        const m = n.match(/^(.+)_(\d+)$/);
        const g = m ? m[1] : n;
        (groups[g] ??= []).push(n);
      }
      for (const [anim, frames] of Object.entries(groups)) {
        this.anims.create({
          key: `${atlasKey}/${anim}`,
          frames: frames.sort().map((f) => ({ key: atlasKey, frame: f })),
          frameRate: anim === 'walk' ? 6 : anim === 'super' ? 12 : 10,
          repeat: anim === 'idle' || anim === 'walk' || anim === 'super' ? -1 : 0,
        });
      }
    }
    this.scene.start('Title');
  }
}
