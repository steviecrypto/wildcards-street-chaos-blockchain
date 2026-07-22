import BootSceneTorontoV2 from './BootSceneTorontoV2.js';

const ATLAS_KEY = 'bully_miniboss_v3';

export default class BootSceneTorontoV3 extends BootSceneTorontoV2 {
  preload() {
    super.preload();
    this.load.atlas(
      ATLAS_KEY,
      'assets/sprites/bully_miniboss_v3.png',
      'assets/sprites/bully_miniboss_v3.json',
    );
  }

  create() {
    const groups = {};
    for (const name of this.textures.get(ATLAS_KEY).getFrameNames()) {
      const match = name.match(/^(.+)_(\d+)$/);
      const group = match ? match[1] : name;
      (groups[group] ??= []).push(name);
    }

    for (const [name, frames] of Object.entries(groups)) {
      this.anims.create({
        key: `${ATLAS_KEY}/${name}`,
        frames: frames
          .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
          .map((frame) => ({ key: ATLAS_KEY, frame })),
        frameRate: name === 'walk' ? 9 : name === 'idle' ? 5 : name === 'charge' ? 10 : 8,
        repeat: name === 'idle' || name === 'walk' ? -1 : 0,
      });
    }
    super.create();
  }
}
