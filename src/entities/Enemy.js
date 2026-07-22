import Phaser from 'phaser';
import { FLOOR_TOP, FLOOR_BOTTOM } from '../constants.js';
import * as SM from '../logic/stateMachine.js';
import { decide } from '../logic/enemyAi.js';

const CFG = { comboWindowMs: 0, attackRecoveryMs: 400 };

export default class Enemy {
  constructor(scene, x, y, texKey = 'bully', hp = 40, damage = 8, speed = 150) {
    this.scene = scene; this.texKey = texKey;
    this.x = x; this.y = Phaser.Math.Clamp(y, FLOOR_TOP, FLOOR_BOTTOM);
    this.facing = -1; this.hp = hp; this.maxHp = hp;
    this.damage = damage; this.speed = speed;
    this.sm = SM.createState();
    this.attackReadyAt = 0;
    this.pendingHits = [];
    // each enemy fights in its own depth lane so groups don't stack on one spot
    this.laneOffset = Phaser.Math.Between(-35, 35);
    this.sprite = scene.add.sprite(x, y, texKey, 'idle_0').setOrigin(0.5, 1);
  }

  get attacking() { return this.sm.state.startsWith('punch'); }
  get dying() { return this.hp <= 0; }
  get gone() { return this.hp <= 0 && this.sm.state !== 'down'; }

  update(now, dtMs, player, attackersActive) {
    const dt = dtMs / 1000;
    this.sm = SM.tick(this.sm, now);
    if (this.dying) { this.render(); return; }
    if (SM.isActionable(this.sm)) {
      const d = decide(
        { x: this.x, y: this.y, attackReadyAt: this.attackReadyAt },
        { x: player.x, y: Phaser.Math.Clamp(player.y + this.laneOffset, FLOOR_TOP, FLOOR_BOTTOM) },
        { attackersActive, now },
      );
      if (d.type === 'attack') {
        this.facing = Math.sign(player.x - this.x) || this.facing;
        this.sm = SM.tryAttack(this.sm, CFG, now);
        this.attackReadyAt = now + 1400;
        this.pendingHits.push({ move: 'punch1', at: now + 160 }); // telegraphed windup
      } else if (d.type === 'move') {
        if (d.dx) this.facing = d.dx;
        this.x += d.dx * this.speed * dt;
        this.y = Phaser.Math.Clamp(this.y + d.dy * this.speed * 0.6 * dt, FLOOR_TOP, FLOOR_BOTTOM);
        this.sm = { ...this.sm, state: d.dx || d.dy ? 'walk' : 'idle' };
      } else {
        this.sm = { ...this.sm, state: 'idle' };
      }
    }
    this.render();
  }

  takeHit({ damage, knockdown, knockbackX }, now) {
    const before = this.sm.state;
    const willDie = this.hp - damage <= 0;
    this.sm = (knockdown || willDie) ? SM.applyKnockdown(this.sm, now) : SM.applyHurt(this.sm, now);
    if (this.sm.state === before) return false;
    this.hp -= damage;
    this.x += knockbackX;
    return true;
  }

  render() {
    this.sprite.x = this.x; this.sprite.y = this.y;
    this.sprite.setFlipX(this.facing === -1);
    this.sprite.setDepth(this.y);
    const map = { punch1: 'attack', punch2: 'attack', punch3: 'attack' };
    const anim = `${this.texKey}/${map[this.sm.state] ?? this.sm.state}`;
    if (this.sprite.anims.currentAnim?.key !== anim && this.scene.anims.exists(anim)) {
      this.sprite.play(anim);
    }
  }
}
