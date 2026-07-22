import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { INTRO_FIT_V17 } from '../../src/config/introFitV17.js';

const ROOT = process.cwd();

describe('V17 full-frame intro fit', () => {
  it('uses a 16:9 contain frame smaller than the 1280x720 canvas', () => {
    expect(INTRO_FIT_V17.mode).toBe('contain');
    expect(INTRO_FIT_V17.safeWidth / INTRO_FIT_V17.safeHeight).toBe(16 / 9);
    expect(INTRO_FIT_V17.safeWidth).toBeLessThan(INTRO_FIT_V17.sourceWidth);
    expect(INTRO_FIT_V17.safeHeight).toBeLessThan(INTRO_FIT_V17.sourceHeight);
  });

  it('applies the safe size without editing V16', () => {
    const scene = fs.readFileSync(path.join(ROOT, 'src', 'scenes', 'TitleSceneNewestV17.js'), 'utf8');
    expect(scene).toContain('.setDisplaySize(INTRO_FIT_V17.safeWidth, INTRO_FIT_V17.safeHeight)');
    expect(fs.existsSync(path.join(ROOT, 'src', 'scenes', 'TitleSceneNewestV16.js'))).toBe(true);
  });
});

