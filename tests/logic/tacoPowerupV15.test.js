import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { TACO_POWERUP_V15 } from '../../src/config/tacoPowerupV15.js';

const ROOT = process.cwd();

describe('V15 taco power-up', () => {
  it('restores health, recharges super, and awards points', () => {
    expect(TACO_POWERUP_V15.healHp).toBe(35);
    expect(TACO_POWERUP_V15.score).toBe(250);
    expect(TACO_POWERUP_V15.spawnSection).toBe(1);

    const scene = fs.readFileSync(path.join(ROOT, 'src', 'scenes', 'GameSceneNewestV15.js'), 'utf8');
    expect(scene).toContain('Math.min(this.player.maxHp');
    expect(scene).toContain('this.player.superReadyAt = 0');
    expect(scene).toContain('this.score += TACO_POWERUP_V15.score');
  });

  it('spawns at most one taco in the middle zone of each level', () => {
    const scene = fs.readFileSync(path.join(ROOT, 'src', 'scenes', 'GameSceneNewestV15.js'), 'utf8');
    expect(scene).toContain('this.tacoSpawnedSectionsV15 = new Set()');
    expect(scene).toContain('this.progress.section !== TACO_POWERUP_V15.spawnSection');
    expect(scene).toContain('this.tacoSpawnedSectionsV15.has(spawnKey)');
  });

  it('loads a separate transparent taco sprite without replacing older assets', () => {
    const taco = path.join(ROOT, 'assets', 'powerups', 'taco_powerup_v15.png');
    expect(fs.existsSync(taco)).toBe(true);
    expect(fs.statSync(taco).size).toBeGreaterThan(10_000);
    expect(fs.existsSync(path.join(ROOT, 'src', 'main-newest-v14.js'))).toBe(true);
  });
});

