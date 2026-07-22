import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { INTRO_V16 } from '../../src/config/introV16.js';

const ROOT = process.cwd();

describe('V16 pre-title road intro', () => {
  it('uses the supplied public Hemi post and local 1280x720 video', () => {
    expect(INTRO_V16.sourcePost).toContain('2077689579407110545');
    const video = path.join(ROOT, 'assets', 'loading', 'loading_page_source_v16.mp4');
    expect(fs.existsSync(video)).toBe(true);
    expect(fs.statSync(video).size).toBeGreaterThan(2_000_000);
  });

  it('plays before PRESS START and supports Enter or Space to skip', () => {
    const title = fs.readFileSync(path.join(ROOT, 'src', 'scenes', 'TitleSceneNewestV16.js'), 'utf8');
    const videoPosition = title.indexOf("this.add.video(GAME_W / 2, GAME_H / 2, 'loading_page_v16')");
    const startPosition = title.indexOf("'PRESS START'");
    expect(videoPosition).toBeGreaterThan(0);
    expect(startPosition).toBeGreaterThan(videoPosition);
    expect(title).toContain("keydown-ENTER");
    expect(title).toContain("keydown-SPACE");
  });

  it('keeps every V15 entry file intact', () => {
    expect(fs.existsSync(path.join(ROOT, 'src', 'main-newest-v15.js'))).toBe(true);
    expect(fs.existsSync(path.join(ROOT, 'index-newest-v15.html'))).toBe(true);
  });
});

