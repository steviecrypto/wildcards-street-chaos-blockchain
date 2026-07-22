import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { VIDEO_PRESENTATION_V19 } from '../../src/config/videoPresentationV19.js';

const ROOT = process.cwd();

describe('V19 native video rendering', () => {
  it('uses native HTML contain mode at the original 1280x720 resolution', () => {
    expect(VIDEO_PRESENTATION_V19.mode).toBe('native-html-contain');
    expect(VIDEO_PRESENTATION_V19.width).toBe(1280);
    expect(VIDEO_PRESENTATION_V19.height).toBe(720);
    const helper = fs.readFileSync(path.join(ROOT, 'src', 'ui', 'HtmlVideoOverlayV19.js'), 'utf8');
    expect(helper).toContain("objectFit: 'contain'");
    expect(helper).toContain("width: '1280px'");
    expect(helper).toContain("height: '720px'");
    expect(helper).toContain("maxWidth: '90vw'");
    expect(helper).toContain("maxHeight: '90vh'");
  });

  it('uses the original Hemi video rather than the re-encoded cut-in', () => {
    const scene = fs.readFileSync(path.join(ROOT, 'src', 'scenes', 'GameSceneNewestV19.js'), 'utf8');
    expect(scene).toContain('hemi_taco_animation_source_v16.mp4');
    expect(scene).not.toContain('taco_powerup_cutscene_v16.mp4');
    expect(VIDEO_PRESENTATION_V19.tacoStartSec).toBe(3.45);
    expect(VIDEO_PRESENTATION_V19.tacoEndSec).toBe(5.40);
  });

  it('keeps V18 intact in separate entry files', () => {
    expect(fs.existsSync(path.join(ROOT, 'src', 'main-newest-v18.js'))).toBe(true);
    expect(fs.existsSync(path.join(ROOT, 'index-newest-v18.html'))).toBe(true);
  });
});

