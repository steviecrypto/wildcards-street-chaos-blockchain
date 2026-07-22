import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { TACO_POWERUP_V16 } from '../../src/config/tacoPowerupV16.js';

const ROOT = process.cwd();

describe('V16 Hemi taco cut-in', () => {
  it('matches the HEALTH +100 animation and fully recharges super', () => {
    expect(TACO_POWERUP_V16.healHp).toBe(100);
    expect(TACO_POWERUP_V16.sourcePost).toContain('2076968421179146593');
    const scene = fs.readFileSync(path.join(ROOT, 'src', 'scenes', 'GameSceneNewestV16.js'), 'utf8');
    expect(scene).toContain('this.player.superReadyAt = 0');
    expect(scene).toContain("this.add.video(GAME_W / 2, GAME_H / 2, 'taco_powerup_cutscene_v16')");
  });

  it('ships the locally trimmed video instead of depending on X during play', () => {
    const video = path.join(ROOT, 'assets', 'powerups', 'taco_powerup_cutscene_v16.mp4');
    expect(fs.existsSync(video)).toBe(true);
    expect(fs.statSync(video).size).toBeGreaterThan(500_000);
  });

  it('freezes combat and clears pending enemy hits during the cut-in', () => {
    const scene = fs.readFileSync(path.join(ROOT, 'src', 'scenes', 'GameSceneNewestV16.js'), 'utf8');
    expect(scene).toContain('if (this._tacoCutscenePlayingV16) return');
    expect(scene).toContain('for (const enemy of this.enemies) enemy.pendingHits = []');
    expect(scene).toContain('this.player.invulnUntil');
  });
});

