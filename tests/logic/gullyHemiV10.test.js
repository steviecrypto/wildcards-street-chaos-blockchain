import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();
const SPRITES = path.join(ROOT, 'assets', 'sprites');

function atlas(fighter) {
  return JSON.parse(fs.readFileSync(path.join(SPRITES, `${fighter}_player_v10_clean_atlas.json`)));
}

describe('Gully and Hemi V10 motion atlases', () => {
  for (const fighter of ['gully', 'hemi']) {
    it(`${fighter} has 24 fixed-origin frames`, () => {
      const data = atlas(fighter);
      expect(Object.keys(data.frames)).toHaveLength(24);
      expect(data.meta.groundY).toBe(316);
      expect(data.meta.size).toEqual({ w: 1920, h: 1280 });
    });
  }

  it('keeps Hemi approved kicks from V7', () => {
    expect(atlas('hemi').meta.kickSource).toBe('hemi_player_v7_fixed_atlas.png');
  });

  it('reverses only Hemi walk playback', () => {
    const boot = fs.readFileSync(path.join(ROOT, 'src', 'scenes', 'BootSceneNewestV10.js'), 'utf8');
    expect(boot).toContain("{ key: 'gully', atlas: GULLY_ATLAS_V10, reverseWalk: false }");
    expect(boot).toContain("{ key: 'hemi', atlas: HEMI_ATLAS_V10, reverseWalk: true }");
    expect(boot).toContain('[...definition.names].reverse()');
  });

  it('gives both fighters the stable Wet Guy motion profile', () => {
    const game = fs.readFileSync(path.join(ROOT, 'src', 'scenes', 'GameSceneNewestV10.js'), 'utf8');
    expect(game).toContain('bobPx: 0.5');
    expect(game).toContain('walkAnimScale: 0.92');
  });
});
