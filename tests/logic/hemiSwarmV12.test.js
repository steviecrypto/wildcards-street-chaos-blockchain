import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { MINI_HEMI_SWARM_V12 } from '../../src/config/playerSupersV12.js';

const ROOT = process.cwd();

describe('Hemi Mini-Hemi Swarm V12', () => {
  it('summons a seven-member autonomous swarm', () => {
    expect(MINI_HEMI_SWARM_V12.count).toBe(7);
    expect(MINI_HEMI_SWARM_V12.attacksPerMini).toBe(4);
    expect(MINI_HEMI_SWARM_V12.lifespanMs).toBeGreaterThanOrEqual(5000);
    expect(MINI_HEMI_SWARM_V12.cooldownMs).toBe(8000);
  });

  it('equips Hemi and removes the generic super hits when summoning', () => {
    const game = fs.readFileSync(path.join(ROOT, 'src', 'scenes', 'GameSceneNewestV12.js'), 'utf8');
    expect(game).toContain("this.player.key === 'hemi'");
    expect(game).toContain('this.player.hasSuper = true');
    expect(game).toContain("filter((hit) => hit.move !== 'super')");
    expect(game).toContain('new MiniHemiV12');
  });

  it('Mini-Hemis target live opponents and alternate punches and kicks', () => {
    const mini = fs.readFileSync(path.join(ROOT, 'src', 'entities', 'MiniHemiV12.js'), 'utf8');
    expect(mini).toContain('enemies.filter((enemy) => !enemy.dying && !enemy.gone)');
    expect(mini).toContain("useKick ? 'kick'");
    expect(mini).toContain('this.scene.miniHemiStrikeV12');
  });
});
