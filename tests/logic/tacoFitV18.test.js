import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { TACO_FIT_V18 } from '../../src/config/tacoFitV18.js';

const ROOT = process.cwd();

describe('V18 taco full-frame rendering', () => {
  it('contains the taco cut-in inside a smaller 16:9 safe frame', () => {
    expect(TACO_FIT_V18.mode).toBe('contain');
    expect(TACO_FIT_V18.cutsceneWidth / TACO_FIT_V18.cutsceneHeight).toBe(16 / 9);
    expect(TACO_FIT_V18.cutsceneWidth).toBeLessThan(1280);
    expect(TACO_FIT_V18.cutsceneHeight).toBeLessThan(720);
  });

  it('uses a separately padded V18 taco asset', () => {
    const taco = path.join(ROOT, 'assets', 'powerups', 'taco_powerup_v18.png');
    expect(fs.existsSync(taco)).toBe(true);
    const scene = fs.readFileSync(path.join(ROOT, 'src', 'scenes', 'GameSceneNewestV18.js'), 'utf8');
    expect(scene).toContain("setTexture('taco_powerup_v18')");
    expect(fs.existsSync(path.join(ROOT, 'assets', 'powerups', 'taco_powerup_v15.png'))).toBe(true);
  });
});

