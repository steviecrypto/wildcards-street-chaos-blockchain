import { TACO_POWERUP_V15 } from '../config/tacoPowerupV15.js';

export default class TacoPowerupV15 {
  constructor(scene, x, y) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.collected = false;

    this.shadow = scene.add.ellipse(x, y + 5, 96, 25, 0x000000, 0.46)
      .setDepth(y - 2);
    this.glow = scene.add.ellipse(x, y - 54, 126, 92, 0xffc52e, 0.18)
      .setDepth(y - 1)
      .setBlendMode('ADD');
    this.sprite = scene.add.image(x, y, 'taco_powerup_v15')
      .setOrigin(0.5, 1)
      .setDepth(y)
      .setScale(0.82);

    this.bobTween = scene.tweens.add({
      targets: this.sprite,
      y: y - 14,
      duration: 620,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
    });
    this.glowTween = scene.tweens.add({
      targets: this.glow,
      alpha: 0.42,
      scaleX: 1.18,
      scaleY: 1.18,
      duration: 520,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
    });
  }

  isTouching(player) {
    return !this.collected
      && Math.abs(player.x - this.x) <= TACO_POWERUP_V15.pickupRangeX
      && Math.abs(player.y - this.y) <= TACO_POWERUP_V15.pickupRangeY;
  }

  collect() {
    if (this.collected) return;
    this.collected = true;
    this.bobTween.stop();
    this.glowTween.stop();
    this.scene.tweens.add({
      targets: [this.sprite, this.glow],
      y: `-=70`,
      alpha: 0,
      scaleX: 1.45,
      scaleY: 1.45,
      duration: 260,
      ease: 'Back.easeIn',
      onComplete: () => this.destroy(),
    });
    this.scene.tweens.add({ targets: this.shadow, alpha: 0, duration: 180 });
  }

  destroy() {
    this.sprite?.destroy();
    this.glow?.destroy();
    this.shadow?.destroy();
  }
}

