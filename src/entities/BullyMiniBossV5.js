import BullyMiniBossV3 from './BullyMiniBossV3.js';

// Same V3 combat behavior, now rendered from the isolated and ground-locked
// V5 atlas. Every cell shares a 320px canvas and a ground line at y=300.
export default class BullyMiniBossV5 extends BullyMiniBossV3 {
  constructor(scene, x, y) {
    super(scene, x, y);
    this.texKey = 'bully_miniboss_v5';
    this.sprite.setTexture(this.texKey, 'idle_0');
    this.sprite.setOrigin(0.5, 300 / 320).setScale(1.22);
    this.displayName = 'THE BULLY V5';
  }
}
