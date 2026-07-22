import Phaser from 'phaser';
import { FLOOR_TOP, FLOOR_BOTTOM } from '../constants.js';
import * as SM from '../logic/stateMachine.js';
import { decide } from '../logic/enemyAi.js';
import { approach } from '../logic/motionV2.js';
import { ENEMY_JAB_V2 } from '../config/bossMovesV2.js';

const CFG = { comboWindowMs: 0, attackRecoveryMs: 400 };
const VARIANT_TINTS = [0xffffff, 0xe8f3ff, 0xfff1d6, 0xe9ffe5];

export default class EnemySmoothV2 {
  constructor(scene, x, y, texKey = 'bully', hp = 40, damage = 8, speed = 150, variant = 0) {
    this.scene = scene; this.texKey = texKey;
    this.x = x; this.y = Phaser.Math.Clamp(y, FLOOR_TOP, FLOOR_BOTTOM);
    this.vx = 0; this.vy = 0;
    this.facing = -1; this.hp = hp; this.maxHp = hp;
    this.damage = damage; this.speed = speed;
    this.sm = SM.createState();
    this.attackReadyAt = 0;
    this.pendingHits = [];
    this.attackMove = ENEMY_JAB_V2;
    this.laneOffset = ((variant % 5) - 2) * 16;
    const isBoss = texKey === 'bruiser' || texKey.includes('boss');
    this.shadow = scene.add.ellipse(x, y + 2, isBoss ? 124 : 96, 24, 0x000000, 0.44)
      .setDepth(y - 1);
    this.sprite = scene.add.sprite(x, y, texKey, 'idle_0').setOrigin(0.5, 1)
      .setTint(VARIANT_TINTS[variant % VARIANT_TINTS.length]);
  }

  get attacking() { return this.sm.state.startsWith('punch'); }
  get dying() { return this.hp <= 0; }
  get gone() { return this.hp <= 0 && this.sm.state !== 'down'; }

  update(now, dtMs, player, attackersActive) {
    const dt = Math.min(dtMs, 34) / 1000;
    this.sm = SM.tick(this.sm, now);
    if (this.dying) { this.vx = 0; this.vy = 0; this.render(); return; }

    let targetVX = 0, targetVY = 0;
    if (SM.isActionable(this.sm)) {
      const d = decide(
        { x: this.x, y: this.y, attackReadyAt: this.attackReadyAt },
        { x: player.x, y: Phaser.Math.Clamp(player.y + this.laneOffset, FLOOR_TOP, FLOOR_BOTTOM) },
        { attackersActive, now },
      );
      if (d.type === 'attack') {
        const move = this.attackMove;
        this.facing = Math.sign(player.x - this.x) || this.facing;
        this.sm = SM.tryAttack(this.sm, CFG, now);
        this.sm = { ...this.sm, until: now + move.totalMs };
        this.attackReadyAt = now + move.cooldownMs;
        this.x += this.facing * move.lungePx;
        this.pendingHits.push({ move: move.key, at: now + move.activeAtMs, def: move });
      } else if (d.type === 'move') {
        if (d.dx) this.facing = d.dx;
        targetVX = d.dx * this.speed;
        targetVY = d.dy * this.speed * 0.6;
      } else {
        this.sm = { ...this.sm, state: 'idle' };
      }
    }

    const moving = targetVX !== 0 || targetVY !== 0;
    const rate = moving ? 1350 : 2100;
    this.vx = approach(this.vx, targetVX, rate * dt);
    this.vy = approach(this.vy, targetVY, rate * dt);
    this.x += this.vx * dt;
    this.y = Phaser.Math.Clamp(this.y + this.vy * dt, FLOOR_TOP, FLOOR_BOTTOM);
    if (SM.isActionable(this.sm)) {
      this.sm = { ...this.sm, state: Math.abs(this.vx) + Math.abs(this.vy) > 10 ? 'walk' : 'idle' };
    }
    this.render();
  }

  takeHit({ damage, knockdown, knockbackX }, now) {
    const before = this.sm.state;
    const willDie = this.hp - damage <= 0;
    this.sm = (knockdown || willDie) ? SM.applyKnockdown(this.sm, now) : SM.applyHurt(this.sm, now);
    if (this.sm.state === before) return false;
    this.hp -= damage;
    this.vx = 0; this.vy = 0;
    this.x += knockbackX;
    return true;
  }

  render() {
    this.shadow.setPosition(this.x, this.y + 2).setDepth(this.y - 1);
    this.sprite.x = this.x; this.sprite.y = this.y;
    this.sprite.setFlipX(this.facing === -1);
    this.sprite.setDepth(this.y);
    const map = { punch1: 'attack', punch2: 'attack', punch3: 'attack' };
    const wanted = `${this.texKey}/${map[this.sm.state] ?? this.sm.state}`;
    const fallback = `${this.texKey}/idle`;
    const anim = this.scene.anims.exists(wanted) ? wanted : fallback;
    if (this.sprite.anims.currentAnim?.key !== anim && this.scene.anims.exists(anim)) this.sprite.play(anim);
  }
}
