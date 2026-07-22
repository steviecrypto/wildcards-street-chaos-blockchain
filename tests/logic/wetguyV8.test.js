import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();
const ATLAS_PATH = path.join(ROOT, 'assets', 'sprites', 'wetguy_player_v8_clean_atlas.json');

describe('Wet Guy V8 clean-anchor atlas', () => {
  it('contains the complete 24-frame action map', () => {
    const atlas = JSON.parse(fs.readFileSync(ATLAS_PATH, 'utf8'));
    expect(Object.keys(atlas.frames)).toHaveLength(24);
    expect(atlas.meta.groundY).toBe(316);
    expect(atlas.meta.size).toEqual({ w: 1920, h: 1280 });
    for (const frame of Object.values(atlas.frames)) {
      expect(frame.frame.w).toBe(320);
      expect(frame.frame.h).toBe(320);
    }
  });

  it('uses a V8-only atlas and reduced walk bob', () => {
    const player = fs.readFileSync(path.join(ROOT, 'src', 'entities', 'PlayerSmoothV8.js'), 'utf8');
    const game = fs.readFileSync(path.join(ROOT, 'src', 'scenes', 'GameSceneNewestV8.js'), 'utf8');
    expect(player).toContain("wetguy_player_v8_clean_atlas");
    expect(game).toContain('bobPx: 0.5');
    expect(game).toContain('walkAnimScale: 0.92');
  });
});
