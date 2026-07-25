import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();
const SPRITES = path.join(ROOT, 'assets', 'sprites');
const REQUIRED_FRAMES = [
  'idle_0', 'idle_1', 'idle_2', 'idle_3',
  'walk_0', 'walk_1', 'walk_2', 'walk_3',
  'walk_4', 'walk_5', 'walk_6',
  'punch1_0', 'punch1_1',
  'punch2_0', 'punch2_1',
  'punch3_0', 'punch3_1',
  'kick_0', 'kick_1',
  'jump_0', 'jumpkick_0',
  'hurt_0', 'hurt_1',
  'down_0', 'getup_0',
];

describe('MrStevie-only V26 motion upgrade', () => {
  it('provides every mapped state on fixed 320px frames', () => {
    const atlas = JSON.parse(
      fs.readFileSync(
        path.join(SPRITES, 'mrstevie_player_v26_atlas.json'),
        'utf8',
      ),
    );
    expect(Object.keys(atlas.frames).sort()).toEqual(
      [...REQUIRED_FRAMES].sort(),
    );
    expect(atlas.meta.size).toEqual({ w: 1920, h: 1280 });
    expect(atlas.meta.groundY).toBe(316);
    for (const frame of Object.values(atlas.frames)) {
      expect(frame.frame.w).toBe(320);
      expect(frame.frame.h).toBe(320);
      expect(frame.trimmed).toBe(false);
    }
  });

  it('routes only MrStevie to the new player prototype', () => {
    const game = fs.readFileSync(
      path.join(ROOT, 'src', 'scenes', 'GameSceneNewestV26.js'),
      'utf8',
    );
    expect(game).toContain("if (this.player.key !== 'mrstevie') return");
    expect(game).toContain(
      'Object.setPrototypeOf(this.player, PlayerSmoothV26.prototype)',
    );
  });

  it('keeps other fighters and the smoke super on the V20 render chain', () => {
    const player = fs.readFileSync(
      path.join(ROOT, 'src', 'entities', 'PlayerSmoothV26.js'),
      'utf8',
    );
    expect(player).toContain(
      "this.key !== 'mrstevie' || this.sm.state === 'super'",
    );
    expect(player).toContain('super.render()');
    expect(player).toContain('.setPosition(this.x, this.y - this.z)');
  });

  it('preserves the blockchain services in the V26 entry point', () => {
    const main = fs.readFileSync(
      path.join(ROOT, 'src', 'main-newest-v26.js'),
      'utf8',
    );
    expect(main).toContain('WalletSessionV21.js');
    expect(main).toContain('SolanaBalanceServiceV22.js');
    expect(main).toContain('WalletAccessServiceV23.js');
    expect(main).toContain('MusicServiceV25.js');
  });
});

