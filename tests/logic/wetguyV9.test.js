import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();
const SPRITES = path.join(ROOT, 'assets', 'sprites');

describe('Wet Guy V9 animation progression', () => {
  it('declares six looping walk frames', () => {
    const boot = fs.readFileSync(path.join(ROOT, 'src', 'scenes', 'BootSceneNewestV9.js'), 'utf8');
    const atlas = JSON.parse(fs.readFileSync(path.join(SPRITES, 'wetguy_player_v9_walkfix_atlas.json')));
    const walkFrames = Object.keys(atlas.frames).filter((frame) => frame.startsWith('walk_'));
    expect(walkFrames).toEqual(['walk_0', 'walk_1', 'walk_2', 'walk_3', 'walk_4', 'walk_5']);
    expect(boot).toContain("name === 'walk' ? 9");
  });

  it('selects V9 directly instead of restarting through the V7 renderer', () => {
    const player = fs.readFileSync(path.join(ROOT, 'src', 'entities', 'PlayerSmoothV9.js'), 'utf8');
    expect(player).not.toContain('super.render()');
    expect(player).toContain('atlasKey = WETGUY_ATLAS_V9');
    expect(player).toContain("this.sprite.anims.currentAnim?.key !== animation");
  });

  it('records the approved V7 kick source and clean V8 source', () => {
    const atlas = JSON.parse(fs.readFileSync(path.join(SPRITES, 'wetguy_player_v9_walkfix_atlas.json')));
    expect(atlas.meta.kickSource).toBe('wetguy_player_v7_fixed_atlas.png');
    expect(atlas.meta.otherFrameSource).toBe('wetguy_player_v8_clean_atlas.png');
  });
});
