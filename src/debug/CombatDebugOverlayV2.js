import Phaser from 'phaser';
import { DEPTH_TOLERANCE } from '../constants.js';

// Inspired by MUGEN's collision-box display. F2 toggles hurt boxes, attack
// reach, depth lanes, current states, and sprite anchor points.
export default class CombatDebugOverlayV2 {
  constructor(scene) {
    this.scene = scene;
    this.enabled = false;
    this.graphics = scene.add.graphics().setDepth(10000).setScrollFactor(1);
    this.label = scene.add.text(12, 102, '', {
      fontFamily: 'monospace', fontSize: 14, color: '#ffffff',
      backgroundColor: '#000000', padding: { x: 6, y: 4 },
    }).setDepth(10001).setScrollFactor(0).setVisible(false);
    scene.input.keyboard.on('keydown-F2', () => {
      this.enabled = !this.enabled;
      this.graphics.clear();
      this.label.setVisible(this.enabled);
    });
  }

  update(player, enemies) {
    if (!this.enabled) return;
    const g = this.graphics;
    g.clear();
    g.lineStyle(2, 0x33ccff, 0.9);
    g.strokeRect(player.x - 35, player.y - 180, 70, 180);
    g.lineBetween(player.x - 45, player.y, player.x + 45, player.y);
    g.fillStyle(0x33ccff, 1).fillCircle(player.x, player.y, 4);

    if (player.pendingHits.length) {
      const reach = 95;
      const left = player.facing > 0 ? player.x : player.x - reach;
      g.lineStyle(2, 0xff3333, 0.95);
      g.strokeRect(left, player.y - DEPTH_TOLERANCE, reach, DEPTH_TOLERANCE * 2);
    }

    for (const enemy of enemies) {
      g.lineStyle(2, enemy.isBoss ? 0xff44ff : 0xffcc33, 0.9);
      g.strokeRect(enemy.x - 35, enemy.y - 180, 70, 180);
      g.lineBetween(enemy.x - 45, enemy.y, enemy.x + 45, enemy.y);
      g.fillStyle(enemy.isBoss ? 0xff44ff : 0xffcc33, 1).fillCircle(enemy.x, enemy.y, 4);
      if (enemy.pendingHits.length) {
        const reach = enemy.attackMove?.range ?? 85;
        const left = enemy.facing > 0 ? enemy.x : enemy.x - reach;
        g.lineStyle(2, 0xff3333, 0.95);
        g.strokeRect(left, enemy.y - DEPTH_TOLERANCE, reach, DEPTH_TOLERANCE * 2);
      }
    }

    const enemyStates = enemies.map((enemy) => `${enemy.displayName ?? enemy.texKey}:${enemy.sm.state}`).join('  ');
    this.label.setText(`F2 HITBOX DEBUG  P:${player.sm.state}  ${enemyStates}`);
  }
}
