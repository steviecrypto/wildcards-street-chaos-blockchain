import Phaser from 'phaser';
import { FLOOR_TOP, FLOOR_BOTTOM, GRAVITY, JUMP_VELOCITY } from '../constants.js';
import { deriveStats } from '../logic/stats.js';
import * as SM from '../logic/stateMachine.js';

const ANIM_FOR = {
  idle: 'idle', walk: 'walk', punch1: 'punch1', punch2: 'punch2', punch3: 'punch3',
  kick: 'kick', jump: 'jump', jumpkick: 'jumpkick', hurt: 'hurt', down: 'down', getup: 'getup',
  super: 'super',
};

export default class Player {
  constructor(scene, character, x, y) {
    this.scene = scene;
    this.key = character.key;
    this.stats = deriveStats(character.stats);
    this.x = x; this.y = y; this.z = 0; this.vz = 0;
    this.facing = 1;
    this.hp = 100; this.maxHp = 100;
    this.sm = SM.createState();
    this.pendingHits = []; // {move, at} consumed by GameScene
    this.invulnUntil = 0;
    this.sprite = scene.add.sprite(x, y, this.key, 'idle_0').setOrigin(0.5, 1);
    this.keys = scene.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,J,K,L,I');
    this.hasSuper = scene.anims.exists(`${this.key}/super`);
  }

  update(now, dtMs) {
    const dt = dtMs / 1000;
    this.sm = SM.tick(this.sm, now);

    const left = (this.keys.A.isDown || this.keys.LEFT.isDown) ? 1 : 0;
    const right = (this.keys.D.isDown || this.keys.RIGHT.isDown) ? 1 : 0;
    const up = (this.keys.W.isDown || this.keys.UP.isDown) ? 1 : 0;
    const down = (this.keys.S.isDown || this.keys.DOWN.isDown) ? 1 : 0;

    if (Phaser.Input.Keyboard.JustDown(this.keys.J)) {
      const before = this.sm.state;
      this.sm = SM.tryAttack(this.sm, this.stats, now);
      if (this.sm.state !== before) {
        this.pendingHits.push({ move: this.sm.state, at: now + 90 });
        if (this.sm.state !== 'jumpkick') this.x += this.facing * 22; // arcade lunge
      }
    }
    if (this.hasSuper && Phaser.Input.Keyboard.JustDown(this.keys.I)) {
      const before = this.sm.state;
      this.sm = SM.trySuper(this.sm, now);
      if (this.sm.state !== before) {
        this.hp = Math.max(1, this.hp - 8); // classic desperation-move cost
        for (let i = 0; i < 5; i++) this.pendingHits.push({ move: 'super', at: now + 150 + i * 200 });
      }
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.L)) {
      const before = this.sm.state;
      this.sm = SM.tryKick(this.sm, now);
      if (this.sm.state !== before) {
        this.pendingHits.push({ move: 'kick', at: now + 110 });
        this.x += this.facing * 26;
      }
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.K)) {
      const before = this.sm.state;
      this.sm = SM.tryJump(this.sm, now);
      if (this.sm.state === 'jump' && before !== 'jump') this.vz = JUMP_VELOCITY;
    }

    const airborne = this.sm.state === 'jump' || this.sm.state === 'jumpkick';
    if (SM.isActionable(this.sm) || airborne) {
      const sp = this.stats.walkSpeed;
      const dx = right - left, dy = down - up;
      if (dx) this.facing = dx;
      this.x += dx * sp * dt;
      if (!airborne) {
        this.y = Phaser.Math.Clamp(this.y + dy * sp * 0.6 * dt, FLOOR_TOP, FLOOR_BOTTOM);
        this.sm = { ...this.sm, state: dx || dy ? 'walk' : 'idle' };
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
    if (this.sm.state === before) return false; // invulnerable (down/getup)
    this.hp = Math.max(0, this.hp - damage);
    this.x += knockbackX;
    return true;
  }

  respawn(now) {
    this.hp = this.maxHp;
    this.sm = SM.createState();
    this.z = 0; this.vz = 0;
    this.invulnUntil = now + 2000;
  }

  render() {
    // only show the run stride when actually displacing — pressed against a
    // wall or screen edge the fighter stands instead of running in place
    const moved = Math.abs(this.x - (this._lx ?? this.x)) > 0.6
      || Math.abs(this.y - (this._ly ?? this.y)) > 0.6;
    this._lx = this.x; this._ly = this.y;
    const visState = this.sm.state === 'walk' && !moved ? 'idle' : this.sm.state;
    // real 2-frame stride now animates the legs; keep just a hint of bounce
    const bob = visState === 'walk' ? Math.abs(Math.sin(this.scene.time.now / 90)) * 3 : 0;
    this.visState = visState;
    this.sprite.x = this.x;
    this.sprite.y = this.y - this.z - bob;
    this.sprite.setFlipX(this.facing === -1);
    this.sprite.setDepth(this.y);
    this.sprite.setAlpha(this.scene.time.now < this.invulnUntil ? 0.5 : 1);
    const anim = `${this.key}/${ANIM_FOR[this.visState] ?? 'idle'}`;
    if (this.sprite.anims.currentAnim?.key !== anim && this.scene.anims.exists(anim)) {
      this.sprite.play(anim);
    }
  }
}
