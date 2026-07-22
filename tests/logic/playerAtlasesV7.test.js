import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();
const PLAYER_FRAMES = [
  'idle_0', 'idle_1', 'idle_2', 'idle_3',
  'walk_0', 'walk_1', 'walk_2', 'walk_3', 'walk_4', 'walk_5',
  'punch1_0', 'punch1_1', 'punch2_0', 'punch2_1', 'punch3_0', 'punch3_1',
  'kick_0', 'kick_1', 'jump_0', 'jumpkick_0', 'hurt_0', 'hurt_1', 'down_0', 'getup_0',
];

function readAtlas(name) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, 'assets', 'sprites', `${name}.json`), 'utf8'));
}

describe('V7 player animation atlases', () => {
  for (const fighter of ['wetguy', 'gully', 'hemi']) {
    it(`${fighter} has every fixed-origin gameplay frame`, () => {
      const atlas = readAtlas(`${fighter}_player_v7_fixed_atlas`);
      expect(Object.keys(atlas.frames)).toEqual(PLAYER_FRAMES);
      expect(atlas.meta.size).toEqual({ w: 1920, h: 1280 });
      for (const frame of Object.values(atlas.frames)) {
        expect(frame.frame.w).toBe(320);
        expect(frame.frame.h).toBe(320);
      }
    });
  }

  it('MrStevie has a six-stage fixed-origin smoke performance', () => {
    const atlas = readAtlas('mrstevie_smoke_super_v7_atlas');
    expect(Object.keys(atlas.frames)).toEqual([
      'super_0', 'super_1', 'super_2', 'super_3', 'super_4', 'super_5',
    ]);
    expect(atlas.meta.size).toEqual({ w: 2160, h: 540 });
  });

  it('V7 smoke behavior uses a cooldown and a dedicated knockout event', () => {
    const player = fs.readFileSync(path.join(ROOT, 'src', 'entities', 'PlayerSmoothV7.js'), 'utf8');
    const game = fs.readFileSync(path.join(ROOT, 'src', 'scenes', 'GameSceneNewestV7.js'), 'utf8');
    expect(player).toContain('SMOKE_SUPER_COOLDOWN_MS = 12000');
    expect(player).toContain("move: 'smoke_super_v7'");
    expect(game).toContain('knockOutEveryoneV7');
    expect(game).toContain('enemy.pendingHits = []');
  });
});
