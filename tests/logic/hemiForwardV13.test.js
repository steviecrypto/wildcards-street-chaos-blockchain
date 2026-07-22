import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();

describe('Hemi V13 forward walking', () => {
  it('uses natural walk-frame order in a separate atlas key', () => {
    const boot = fs.readFileSync(path.join(ROOT, 'src', 'scenes', 'BootSceneNewestV13.js'), 'utf8');
    expect(boot).toContain('definition.names.map');
    expect(boot).not.toContain('[...definition.names].reverse()');
    expect(boot).toContain('HEMI_ATLAS_V13');
  });

  it('inverts facing only while the main Hemi is walking', () => {
    const player = fs.readFileSync(path.join(ROOT, 'src', 'entities', 'PlayerSmoothV13.js'), 'utf8');
    expect(player).toContain("this.key === 'hemi' && visState === 'walk'");
    expect(player).toContain('reverseHemiWalkFacing ? this.facing === 1 : this.facing === -1');
  });

  it('applies the same correction to Mini-Hemi chase movement', () => {
    const mini = fs.readFileSync(path.join(ROOT, 'src', 'entities', 'MiniHemiV13.js'), 'utf8');
    expect(mini).toContain("this.state === 'chase'");
    expect(mini).toContain('reverseWalkFacing ? this.facing === 1 : this.facing === -1');
  });
});
