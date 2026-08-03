import Phaser from 'phaser';
import { FLOOR_TOP, FLOOR_BOTTOM, GRAVITY, JUMP_VELOCITY } from '../constants.js';
import { deriveStats } from '../logic/stats.js';
import * as SM from '../logic/stateMachine.js';
import { approach } from '../logic/motionV2.js';
import { DEFAULT_MOVEMENT_PROFILE_V2, MOVEMENT_PROFILES_V2 } from '../config/movementProfilesV2.js';
import PlayerControlsV2 from '../input/PlayerControlsV2.js';

const ANIM_FOR = {
  idle: 'idle', walk: 'walk', punch1: 'punch1', punch2: 'punch2', punch3: 'punch3',
  kick: 'kick', jump: 'jump', jumpkick: 'jumpkick', hurt: 'hurt', down: 'down', getup: 'getup',
  super: 'super',
};

const FULL_V7_FIGHTERS = new Set(['wetguy', 'gully', 'hemi']);
const SMOKE_SUPER_COOLDOWN_MS = 12000;

export default class PlayerSmoothV7 {
  constructor(scene, character, x, y) {
    this.scene = scene;
    this.key = character.key;
    this.stats = deriveStats(character.stats);
    this.motion = MOVEMENT_PROFILES_V2[this.key] ?? DEFAULT_MOVEMENT_PROFILE_V2;
    this.x = x; this.y = y; this.z = 0; this.vz = 0;
    this.vx = 0; this.vy = 0;
    this.facing = 1;
    this.hp = 100; this.maxHp = 100;
    this.sm = SM.createState();
    this.pendingHits = [];
    this.invulnUntil = 0;
    this.superReadyAt = 0;
    this.shadow = scene.add.ellipse(x, y + 2, 104, 25, 0x000000, 0.42).setDepth(y - 1);
    const initialAtlas = FULL_V7_FIGHTERS.has(this.key) ? `${this.key}_player_v7_fixed_atlas` : this.key;
    this.sprite = scene.add.sprite(x, y, initialAtlas, 'idle_0').setOrigin(0.5, 1);
    this.controls = new PlayerControlsV2(scene);
    this.hasSuper = this.key === 'wetguy' || this.key === 'mrstevie';
  }

  update(now, dtMs) {
    const dt = Math.min(dtMs, 34) / 1000;
    this.sm = SM.tick(this.sm, now);

    const input = this.controls.read();
    const left = input.left ? 1 : 0;
    const right = input.right ? 1 : 0;
    const up = input.up ? 1 : 0;
    const down = input.down ? 1 : 0;
    let dx = right - left, dy = down - up;
    const magnitude = Math.hypot(dx, dy);
    if (magnitude > 1) { dx /= magnitude; dy /= magnitude; }

    if (input.punch) {
      const before = this.sm.state;
      this.sm = SM.tryAttack(this.sm, this.stats, now);
      if (this.sm.state !== before) {
        this.pendingHits.push({ move: this.sm.state, at: now + 90 });
        if (this.sm.state !== 'jumpkick') this.x += this.facing * 22;
      }
    }

    if (this.hasSuper && input.super && now >= this.superReadyAt) {
      const before = this.sm.state;
      this.sm = SM.trySuper(this.sm, now);
      if (this.sm.state !== before) {
        if (this.key === 'mrstevie') {
          this.hp = Math.max(1, this.hp - 12);
          this.superReadyAt = now + SMOKE_SUPER_COOLDOWN_MS;
          this.sm = { ...this.sm, until: now + 1600 };
          this.pendingHits.push({ move: 'smoke_super_v7', at: now + 780 });
          this.scene.beginMrStevieSmokeV7?.(this);
        } else {
          // Per-character override; falls back to the original shared cost.
          this.hp = Math.max(1, this.hp - (this.superHpCostV26 ?? 8));
          for (let i = 0; i < 5; i += 1) {
            this.pendingHits.push({ move: 'super', at: now + 150 + i * 200 });
          }
        }
      }
    }

    if (input.kick) {
      const before = this.sm.state;
      this.sm = SM.tryKick(this.sm, now);
      if (this.sm.state !== before) {
        this.pendingHits.push({ move: 'kick', at: now + 110 });
        this.x += this.facing * 26;
      }
    }
    if (input.jump) {
      const before = this.sm.state;
      this.sm = SM.tryJump(this.sm, now);
      if (this.sm.state === 'jump' && before !== 'jump') this.vz = JUMP_VELOCITY;
    }

    const airborne = this.sm.state === 'jump' || this.sm.state === 'jumpkick';
    const actionable = SM.isActionable(this.sm) || airborne;
    const hasInput = actionable && (dx !== 0 || dy !== 0);
    const rate = hasInput ? this.motion.acceleration : this.motion.deceleration;
    const targetVX = actionable ? dx * this.stats.walkSpeed : 0;
    const targetVY = actionable ? dy * this.stats.walkSpeed * 0.6 : 0;
    this.vx = approach(this.vx, targetVX, rate * dt);
    this.vy = approach(this.vy, targetVY, rate * dt);

    if (actionable) {
      if (dx) this.facing = dx;
      this.x += this.vx * dt;
      if (!airborne) {
        this.y = Phaser.Math.Clamp(this.y + this.vy * dt, FLOOR_TOP, FLOOR_BOTTOM);
        this.sm = { ...this.sm, state: Math.abs(this.vx) + Math.abs(this.vy) > 12 ? 'walk' : 'idle' };
      }
    }

    if (airborne) {
      this.vz -= GRAVITY * dt;
      this.z += this.vz * dt;
      if (this.z <= 0) { this.z = 0; this.vz = 0; this.sm = SM.landJump(this.sm, now); }
    }

    this.render();
  }

  takeHit({ damage, knockdown, knockbackX }, now) {
    if (now < this.invulnUntil) return false;
    const before = this.sm.state;
    this.sm = knockdown ? SM.applyKnockdown(this.sm, now) : SM.applyHurt(this.sm, now);
    if (this.sm.state === before) return false;
    this.hp = Math.max(0, this.hp - damage);
    this.vx = 0; this.vy = 0;
    this.x += knockbackX;
    return true;
  }

  respawn(now) {
    this.hp = this.maxHp;
    this.sm = SM.createState();
    this.z = 0; this.vz = 0; this.vx = 0; this.vy = 0;
    this.invulnUntil = now + 2000;
  }

  render() {
    const moved = Math.abs(this.x - (this._lx ?? this.x)) > 0.45
      || Math.abs(this.y - (this._ly ?? this.y)) > 0.45;
    this._lx = this.x; this._ly = this.y;
    const visState = this.sm.state === 'walk' && !moved ? 'idle' : this.sm.state;
    const bob = visState === 'walk'
      ? Math.abs(Math.sin(this.scene.time.now / 92)) * this.motion.bobPx
      : 0;
    this.visState = visState;

    this.shadow.setPosition(this.x, this.y + 2)
      .setScale(Phaser.Math.Clamp(1 - this.z / 750, 0.65, 1), 1)
      .setAlpha(Phaser.Math.Clamp(0.42 - this.z / 1600, 0.18, 0.42))
      .setDepth(this.y - 1);
    this.sprite.x = this.x;
    this.sprite.y = this.y - this.z - bob;
    this.sprite.setFlipX(this.facing === -1);
    this.sprite.setDepth(this.y);
    this.sprite.setAlpha(this.scene.time.now < this.invulnUntil ? 0.5 : 1);

    let atlasKey = this.key;
    let scale = 1;
    let groundOrigin = 1;
    if (this.key === 'mrstevie' && visState === 'super') {
      atlasKey = 'mrstevie_smoke_super_v7_atlas';
      scale = 0.48;
      groundOrigin = 536 / 540;
    } else if (FULL_V7_FIGHTERS.has(this.key) && !(this.key === 'wetguy' && visState === 'super')) {
      atlasKey = `${this.key}_player_v7_fixed_atlas`;
      scale = 1.16;
      groundOrigin = 316 / 320;
    } else if ((visState === 'idle' || visState === 'walk')
      && this.scene.anims.exists(`${this.key}_movement_v2/${visState}`)) {
      atlasKey = `${this.key}_movement_v2`;
      scale = this.motion.movementAtlasScale;
    }

    const wanted = `${atlasKey}/${ANIM_FOR[visState] ?? 'idle'}`;
    const fallback = `${this.key}/idle`;
    const anim = this.scene.anims.exists(wanted) ? wanted : fallback;
    if (this.sprite.anims.currentAnim?.key !== anim && this.scene.anims.exists(anim)) this.sprite.play(anim);
    this.sprite.setOrigin(0.5, groundOrigin).setScale(scale);
    if (this.sprite.anims) this.sprite.anims.timeScale = visState === 'walk' ? this.motion.walkAnimScale : 1;
  }
}

export { FULL_V7_FIGHTERS, SMOKE_SUPER_COOLDOWN_MS };
