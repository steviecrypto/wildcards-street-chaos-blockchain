import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { NICE_STEMS_V11 } from '../../src/config/playerSupersV11.js';

const ROOT = process.cwd();

describe('Gully Nice Stems V11', () => {
  it('has eight ordered super frames', () => {
    const atlas = JSON.parse(fs.readFileSync(
      path.join(ROOT, 'assets', 'sprites', 'gully_nice_stems_v11_atlas.json'),
      'utf8',
    ));
    expect(Object.keys(atlas.frames)).toEqual([
      'super_0', 'super_1', 'super_2', 'super_3',
      'super_4', 'super_5', 'super_6', 'super_7',
    ]);
    expect(atlas.meta.groundY).toBe(436);
  });

  it('is a five-hit area kick with a knockdown finisher', () => {
    expect(NICE_STEMS_V11.displayName).toBe('NICE STEMS!');
    expect(NICE_STEMS_V11.hitCount).toBe(5);
    expect(NICE_STEMS_V11.finisherHit).toBe(4);
    expect(NICE_STEMS_V11.range).toBeGreaterThan(200);
  });

  it('equips Gully and routes his super to the dedicated atlas', () => {
    const game = fs.readFileSync(path.join(ROOT, 'src', 'scenes', 'GameSceneNewestV11.js'), 'utf8');
    const player = fs.readFileSync(path.join(ROOT, 'src', 'entities', 'PlayerSmoothV11.js'), 'utf8');
    expect(game).toContain("this.player.key === 'gully'");
    expect(game).toContain('this.player.hasSuper = true');
    expect(player).toContain("this.key === 'gully' && visState === 'super'");
    expect(player).toContain('GULLY_NICE_STEMS_ATLAS_V11');
  });
});
