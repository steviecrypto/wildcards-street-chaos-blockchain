# Wildcards: Street Chaos — Vertical Slice Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A playable browser vertical slice of Wildcards: Street Chaos — title → SELECT YOUR FIGHTER (4 characters) → school-hallway beat-'em-up stage with enemy waves and a bruiser mini-boss → STAGE CLEAR / GAME OVER — with all art extracted from the two X reference videos.

**Architecture:** Phaser 3 scenes (Boot/Title/Select/Game/Hud) on top of a pure-logic core (`src/logic/`) that has zero Phaser imports and full unit-test coverage. Entities (Player/Enemy/Boss) translate input/AI decisions into state-machine transitions; the render layer just draws whatever the logic says. Assets are produced by a one-time extraction pipeline (yt-dlp → ffmpeg frames → rembg cutouts → PIL atlas packer) whose outputs are committed under `assets/`; game code reads animation frame counts from atlas JSON at runtime so art can be refined without code changes.

**Tech Stack:** Phaser 3 (latest 3.x), Vite, plain JavaScript (ESM), Vitest for logic tests, Python 3.12 + Pillow + rembg for the asset pipeline, yt-dlp + ffmpeg for footage.

**Game constants (used everywhere):** canvas 1280×720 (`pixelArt: true`, scale FIT); floor band world-Y 470→700; depth-hit tolerance |ΔY| ≤ 45; player walk speed 260 px/s baseline.

---

## File Structure

```
index.html                    — Vite entry, canvas mount
package.json / vite.config.js / vitest.config.js
src/
  main.js                     — Phaser.Game config + scene list
  constants.js                — canvas size, floor band, tuning numbers
  scenes/BootScene.js         — loads assets/manifest.json → all assets, error display
  scenes/TitleScene.js        — hero-shot bg, PRESS START
  scenes/SelectScene.js       — 4 fighters, stat bars, pick → GameScene
  scenes/GameScene.js         — stage, camera lock/scroll, wave driver, entities
  scenes/HudScene.js          — portraits, health bars, score, lives, timer
  entities/Player.js          — input → state machine → movement/attacks/render
  entities/Enemy.js           — AI tick → state machine → movement/render
  entities/Boss.js            — Enemy subclass: more HP, different sprite/damage
  logic/stateMachine.js       — pure action state machine
  logic/combat.js             — pure hit detection + damage/knockback
  logic/enemyAi.js            — pure AI decision function
  logic/waves.js              — pure wave/section progression
  logic/stats.js              — pure stat scaling (Power/Speed/Technique)
  config/characters.js        — 4 fighters: stats, texture keys
  config/stage1.js            — sections, scroll bounds, wave definitions
tests/logic/*.test.js         — Vitest suites, one per logic module
tools/                        — asset pipeline (committed, rerunnable)
  extract_frames.ps1          — yt-dlp + ffmpeg commands
  cutout.py                   — rembg background removal for chosen crops
  pack_atlas.py               — PIL grid packer → PNG + Phaser atlas JSON
assets/
  manifest.json               — list of every asset for BootScene
  backgrounds/  sprites/  portraits/  ui/
docs/superpowers/specs|plans/ — this document + the spec
```

Scratch area (NOT committed): `scratch/footage/` (videos), `scratch/frames/` (extracted frames), `scratch/cuts/` (intermediate cutouts). Add to `.gitignore`.

---

## Phase A — Project Scaffold

### Task A1: Vite + Phaser + Vitest scaffold

**Files:** Create `package.json`, `vite.config.js`, `vitest.config.js`, `index.html`, `src/main.js`, `src/constants.js`, `.gitignore`

- [ ] **Step 1: Init npm project and install deps**

```powershell
npm init -y
npm install phaser
npm install -D vite vitest
```

- [ ] **Step 2: Create config files**

`.gitignore`:
```
node_modules/
dist/
scratch/
```

`vite.config.js`:
```js
import { defineConfig } from 'vite';
export default defineConfig({ server: { port: 5173 } });
```

`vitest.config.js`:
```js
import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { include: ['tests/**/*.test.js'] } });
```

`package.json` scripts block (edit into generated file):
```json
"scripts": { "dev": "vite", "build": "vite build", "test": "vitest run" }
```

- [ ] **Step 3: Create `index.html`**

```html
<meta charset="utf-8">
<title>Wildcards: Street Chaos</title>
<style>html,body{margin:0;background:#000;height:100%}#game{height:100%;display:grid;place-items:center}</style>
<div id="game"></div>
<script type="module" src="/src/main.js"></script>
```

- [ ] **Step 4: Create `src/constants.js`**

```js
export const GAME_W = 1280;
export const GAME_H = 720;
export const FLOOR_TOP = 470;   // world-Y of deepest walkable line
export const FLOOR_BOTTOM = 700; // world-Y of nearest walkable line
export const DEPTH_TOLERANCE = 45; // |ΔY| for attacks to connect
export const BASE_WALK_SPEED = 260; // px/s at Speed stat 3
export const GRAVITY = 2400;    // px/s² for jump arc (z-axis)
export const JUMP_VELOCITY = 900;
```

- [ ] **Step 5: Create `src/main.js` with an empty placeholder scene**

```js
import Phaser from 'phaser';
import { GAME_W, GAME_H } from './constants.js';

class PlaceholderScene extends Phaser.Scene {
  create() { this.add.text(GAME_W / 2, GAME_H / 2, 'WILDCARDS: STREET CHAOS', { fontFamily: 'monospace', fontSize: 48, color: '#f80' }).setOrigin(0.5); }
}

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_W, height: GAME_H,
  pixelArt: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [PlaceholderScene],
});
```

- [ ] **Step 6: Verify dev server** — start Vite (browser-pane preview via launch.json), load page, confirm the orange title text renders with no console errors.

- [ ] **Step 7: Commit** — `git add -A && git commit -m "feat: Phaser + Vite + Vitest scaffold"`

---

## Phase B — Asset Pipeline (footage → game assets)

> The two source videos:
> V1 `https://x.com/Hemi137/status/2078213556382703924` — school gameplay, SELECT screen, office cutscene, bruiser
> V2 `https://x.com/Hemi137/status/2076968421179146593` — HUD, Vegas, hit-sparks, coin hero shot

### Task B1: Download footage and extract all frames

**Files:** Create `tools/extract_frames.ps1`; outputs land in `scratch/` (gitignored)

- [ ] **Step 1: Create `tools/extract_frames.ps1`**

```powershell
New-Item -ItemType Directory -Force scratch/footage, scratch/frames/v1, scratch/frames/v2 | Out-Null
yt-dlp -o "scratch/footage/v1.mp4" "https://x.com/Hemi137/status/2078213556382703924"
yt-dlp -o "scratch/footage/v2.mp4" "https://x.com/Hemi137/status/2076968421179146593"
ffmpeg -i scratch/footage/v1.mp4 -vsync 0 "scratch/frames/v1/f_%04d.png"
ffmpeg -i scratch/footage/v2.mp4 -vsync 0 "scratch/frames/v2/f_%04d.png"
```

- [ ] **Step 2: Run it; record video resolution + frame counts** (`ffprobe`). Expected: two mp4s, several hundred PNGs per video.
- [ ] **Step 3: Visually catalog frames** (Read tool on sampled PNGs) and write `scratch/frames/CATALOG.md` noting frame ranges for: title/hero shot, select screen, school gameplay, office cutscene, bruiser appearances, HUD-visible frames, hit-spark frames. This catalog drives every later cut.
- [ ] **Step 4: Commit** the script only — `git add tools/extract_frames.ps1 && git commit -m "feat: footage extraction script"`

### Task B2: Backgrounds (stage, title, select) + UI pieces

**Files:** Create `tools/README-cuts.md` (log of what came from which frame); outputs `assets/backgrounds/school.png`, `assets/backgrounds/title.png`, `assets/backgrounds/select.png`, `assets/ui/go_arrow.png`, `assets/ui/hitspark.png`

- [ ] **Step 1: Stage background.** From the cleanest character-free school-hallway frame(s) in V1 (per CATALOG): crop the gameplay area, remove any characters by patching from sibling frames (PIL paste of clean regions), then extend horizontally to ≥ 3× canvas width (3840×720) by mirroring/retiling locker sections so the stage can scroll. Save `assets/backgrounds/school.png`.
- [ ] **Step 2: Title background.** Cleanest coin-explosion hero-shot frame from V2 start → crop to 1280×720 → `assets/backgrounds/title.png`.
- [ ] **Step 3: Select background.** Cleanest SELECT YOUR FIGHTER frame from V1 (with the 4 fighters + stat bars visible) → 1280×720 → `assets/backgrounds/select.png`. (The select scene overlays its own cursor/highlight on top of this authentic still.)
- [ ] **Step 4: UI pieces.** Hit-spark: crop the orange starburst from V2's special-attack frame, rembg the background → `assets/ui/hitspark.png`. GO arrow: none in footage → build a small flashing "GO ➡" in the HUD font style (last-resort redraw rule) → `assets/ui/go_arrow.png`.
- [ ] **Step 5: Verify each PNG** by Reading it (visual check: correct crop, no artifacts). Log sources in `tools/README-cuts.md`.
- [ ] **Step 6: Commit** — `git add assets tools/README-cuts.md && git commit -m "feat: backgrounds and UI assets from footage"`

### Task B3: HUD portraits and HUD frame

**Files:** Outputs `assets/portraits/{wetguy,gully,mrstevie,hemi}.png`, `assets/ui/hud_strip.png`

- [ ] **Step 1:** From V2's sharpest HUD frames, crop each fighter's portrait box (4 crops) → `assets/portraits/<name>.png` (keep native size, roughly square).
- [ ] **Step 2:** Crop one full-width empty-ish HUD strip region to serve as the HUD backing texture → `assets/ui/hud_strip.png`. If every frame has dynamic bars baked in, instead sample the HUD background color/border and build a minimal backing rectangle in that style (health bars themselves are drawn by HudScene as yellow/red rects, matching the footage).
- [ ] **Step 3:** Verify PNGs visually; log in `tools/README-cuts.md`; commit — `git commit -m "feat: HUD portraits and strip from footage"`.

### Task B4: Cutout + atlas tooling

**Files:** Create `tools/cutout.py`, `tools/pack_atlas.py`

- [ ] **Step 1: Install Python deps** — `pip install pillow rembg onnxruntime`
- [ ] **Step 2: Create `tools/cutout.py`** — crops a region from a frame and removes the background:

```python
"""Usage: python tools/cutout.py <frame.png> <x> <y> <w> <h> <out.png> [--no-rembg]"""
import sys
from PIL import Image

def main():
    src, x, y, w, h, out = sys.argv[1], *map(int, sys.argv[2:6]), sys.argv[6]
    img = Image.open(src).convert('RGBA').crop((x, y, x + w, y + h))
    if '--no-rembg' not in sys.argv:
        from rembg import remove
        img = remove(img)
    img.save(out)
    print(f'{out}: {img.size}')

if __name__ == '__main__':
    main()
```

- [ ] **Step 3: Create `tools/pack_atlas.py`** — packs a folder of cutouts named `<anim>_<i>.png` into one PNG + Phaser 3 atlas JSON:

```python
"""Usage: python tools/pack_atlas.py <cuts_dir> <out_basename> [--height 240]
Frames are normalized to a common height (keeping aspect), bottom-aligned,
grid-packed, and written as <out_basename>.png + <out_basename>.json
(Phaser 3 atlas format). Frame names in JSON = original filename stem."""
import sys, json, math
from pathlib import Path
from PIL import Image

def main():
    cuts = Path(sys.argv[1]); out = sys.argv[2]
    target_h = int(sys.argv[sys.argv.index('--height') + 1]) if '--height' in sys.argv else 240
    files = sorted(cuts.glob('*.png'))
    imgs = []
    for f in files:
        im = Image.open(f).convert('RGBA')
        scale = target_h / im.height
        im = im.resize((max(1, round(im.width * scale)), target_h), Image.LANCZOS)
        imgs.append((f.stem, im))
    cell_w = max(im.width for _, im in imgs) + 4
    cell_h = target_h + 4
    cols = math.ceil(math.sqrt(len(imgs)))
    rows = math.ceil(len(imgs) / cols)
    sheet = Image.new('RGBA', (cols * cell_w, rows * cell_h), (0, 0, 0, 0))
    frames = {}
    for i, (name, im) in enumerate(imgs):
        cx, cy = (i % cols) * cell_w, (i // cols) * cell_h
        px = cx + (cell_w - im.width) // 2
        py = cy + (cell_h - im.height)          # bottom-align
        sheet.paste(im, (px, py))
        frames[name] = {'frame': {'x': px, 'y': py, 'w': im.width, 'h': im.height}}
    sheet.save(out + '.png')
    json.dump({'frames': frames, 'meta': {'image': Path(out).name + '.png'}},
              open(out + '.json', 'w'), indent=1)
    print(f'{out}.png: {sheet.size}, {len(frames)} frames')

if __name__ == '__main__':
    main()
```

- [ ] **Step 4: Smoke-test both scripts** on any frame; commit tools — `git commit -m "feat: cutout and atlas packing tools"`.

### Task B5: Character sprite atlases (the big art task)

**Files:** Outputs `assets/sprites/<name>.png|.json` for `mrstevie`, `wetguy`, `gully`, `hemi`, `bully`, `bruiser`

Required animation set per fighter (frame names in atlas): `idle_0..1`, `walk_0..3`, `punch1_0..1`, `punch2_0..1`, `punch3_0..1`, `jump_0`, `jumpkick_0`, `hurt_0`, `down_0`, `getup_0`. Enemies need: `idle`, `walk`, `attack_0..1`, `hurt`, `down`, `getup`.

- [ ] **Step 1: MrStevie first** (most footage). Work through CATALOG'd V1/V2 frames: for each needed pose, pick the best frame, `cutout.py` the character, clean stray pixels (PIL eraser passes where rembg leaves noise), save to `scratch/cuts/mrstevie/<anim>_<i>.png`. Where footage never shows a pose (e.g. `getup_0`), derive it by editing the closest extracted pose (rotate/shift `down_0`), never by drawing from scratch.
- [ ] **Step 2:** `python tools/pack_atlas.py scratch/cuts/mrstevie assets/sprites/mrstevie --height 240` → verify sheet visually (Read the PNG): consistent scale, clean edges, bottom-aligned feet.
- [ ] **Step 3: Repeat for wetguy, gully, hemi.** Their action footage is thinner; reuse MrStevie's action silhouettes re-headed/re-colored from each character's select-screen/hero-shot cutouts where footage lacks poses (documented per-frame in `tools/README-cuts.md`).
- [ ] **Step 4: Enemies.** Cut the varsity-jacket bully poses from V1 fight frames → `assets/sprites/bully.*`. Cut the tank-top bruiser → `assets/sprites/bruiser.*` (target height 300 — he's bigger).
- [ ] **Step 5: Commit after each character** — `git commit -m "feat: <name> sprite atlas from footage"` (5–6 commits).

### Task B6: Asset manifest

**Files:** Create `assets/manifest.json`

- [ ] **Step 1:** Write the manifest listing every runtime asset:

```json
{
  "images": {
    "bg_school": "assets/backgrounds/school.png",
    "bg_title": "assets/backgrounds/title.png",
    "bg_select": "assets/backgrounds/select.png",
    "ui_hitspark": "assets/ui/hitspark.png",
    "ui_go": "assets/ui/go_arrow.png",
    "ui_hud": "assets/ui/hud_strip.png",
    "portrait_wetguy": "assets/portraits/wetguy.png",
    "portrait_gully": "assets/portraits/gully.png",
    "portrait_mrstevie": "assets/portraits/mrstevie.png",
    "portrait_hemi": "assets/portraits/hemi.png"
  },
  "atlases": {
    "mrstevie": ["assets/sprites/mrstevie.png", "assets/sprites/mrstevie.json"],
    "wetguy": ["assets/sprites/wetguy.png", "assets/sprites/wetguy.json"],
    "gully": ["assets/sprites/gully.png", "assets/sprites/gully.json"],
    "hemi": ["assets/sprites/hemi.png", "assets/sprites/hemi.json"],
    "bully": ["assets/sprites/bully.png", "assets/sprites/bully.json"],
    "bruiser": ["assets/sprites/bruiser.png", "assets/sprites/bruiser.json"]
  }
}
```

- [ ] **Step 2: Commit** — `git commit -m "feat: asset manifest"`.

---

## Phase C — Pure Logic Core (TDD, one module per task)

Every module in this phase: no Phaser imports, Vitest first, implement, pass, commit. Test file mirrors module name under `tests/logic/`.

### Task C1: `src/logic/stats.js`

- [ ] **Step 1: Write `tests/logic/stats.test.js` (failing)**

```js
import { describe, it, expect } from 'vitest';
import { deriveStats } from '../../src/logic/stats.js';

describe('deriveStats', () => {
  it('scales damage with power (stat 3 = baseline 10)', () => {
    expect(deriveStats({ power: 3, speed: 3, technique: 3 }).punchDamage).toBe(10);
    expect(deriveStats({ power: 5, speed: 3, technique: 3 }).punchDamage).toBe(14);
  });
  it('scales walk speed with speed stat', () => {
    expect(deriveStats({ power: 3, speed: 3, technique: 3 }).walkSpeed).toBe(260);
    expect(deriveStats({ power: 3, speed: 5, technique: 3 }).walkSpeed).toBe(320);
  });
  it('scales combo window with technique', () => {
    expect(deriveStats({ power: 3, speed: 3, technique: 3 }).comboWindowMs).toBe(450);
    expect(deriveStats({ power: 3, speed: 3, technique: 5 }).comboWindowMs).toBe(570);
  });
});
```

- [ ] **Step 2: Run** `npm test` → FAIL (module missing)
- [ ] **Step 3: Implement `src/logic/stats.js`**

```js
// Stats 1..5, 3 is baseline. Linear scaling: each point = ±20% of baseline.
const scale = (stat, base) => Math.round(base * (1 + (stat - 3) * 0.2));

export function deriveStats({ power, speed, technique }) {
  return {
    punchDamage: scale(power, 10),
    kickDamage: scale(power, 14),      // jump kick + 3rd combo hit
    walkSpeed: scale(speed, 260),
    comboWindowMs: scale(technique, 450),
    attackRecoveryMs: scale(6 - technique, 260), // higher technique = faster recovery
  };
}
```

- [ ] **Step 4: Run** `npm test` → PASS
- [ ] **Step 5: Commit** — `git commit -m "feat: stat scaling logic"`

### Task C2: `src/logic/stateMachine.js`

The shared action state machine for players AND enemies. State object shape: `{ state: 'idle', until: 0, combo: 0, comboDeadline: 0 }`. All functions take `now` (ms) explicitly — pure and testable.

- [ ] **Step 1: Write `tests/logic/stateMachine.test.js` (failing)**

```js
import { describe, it, expect } from 'vitest';
import { createState, tryAttack, tryJump, applyHurt, applyKnockdown, tick, isActionable, ATTACK_CHAIN } from '../../src/logic/stateMachine.js';

const S = (over = {}) => ({ ...createState(), ...over });
const cfg = { comboWindowMs: 450, attackRecoveryMs: 260 };

describe('attack chain', () => {
  it('starts punch1 from idle', () => {
    const s = tryAttack(S(), cfg, 1000);
    expect(s.state).toBe('punch1');
    expect(s.until).toBe(1000 + ATTACK_CHAIN.punch1.durMs);
  });
  it('chains punch1→punch2 when pressed within combo window after recovery', () => {
    let s = tryAttack(S(), cfg, 1000);
    s = tick(s, s.until + 10);            // recovery elapsed → idle, combo window open
    s = tryAttack(s, cfg, s.comboDeadline - 1);
    expect(s.state).toBe('punch2');
  });
  it('resets to punch1 when combo window expired', () => {
    let s = tryAttack(S(), cfg, 1000);
    s = tick(s, s.until + 10);
    s = tryAttack(s, cfg, s.comboDeadline + 1);
    expect(s.state).toBe('punch1');
  });
  it('ignores attack input mid-swing', () => {
    const s = tryAttack(S(), cfg, 1000);
    expect(tryAttack(s, cfg, 1050)).toBe(s);
  });
});

describe('damage states', () => {
  it('hurt interrupts anything actionable', () => {
    const s = applyHurt(S({ state: 'punch2' }), 1000);
    expect(s.state).toBe('hurt');
  });
  it('knockdown → getup → idle over time', () => {
    let s = applyKnockdown(S(), 1000);
    expect(s.state).toBe('down');
    s = tick(s, s.until + 1);
    expect(s.state).toBe('getup');
    s = tick(s, s.until + 1);
    expect(s.state).toBe('idle');
  });
  it('cannot be hurt while down (invulnerable)', () => {
    const s = applyKnockdown(S(), 1000);
    expect(applyHurt(s, 1100)).toBe(s);
  });
});

describe('actionability', () => {
  it('idle/walk are actionable, others are not', () => {
    expect(isActionable(S())).toBe(true);
    expect(isActionable(S({ state: 'walk' }))).toBe(true);
    expect(isActionable(S({ state: 'hurt' }))).toBe(false);
    expect(isActionable(S({ state: 'down' }))).toBe(false);
  });
  it('jump from idle; jumpkick only from jump', () => {
    const s = tryJump(S(), 1000);
    expect(s.state).toBe('jump');
    const k = tryAttack(s, cfg, 1100);
    expect(k.state).toBe('jumpkick');
  });
});
```

- [ ] **Step 2: Run** → FAIL
- [ ] **Step 3: Implement `src/logic/stateMachine.js`**

```js
// Durations of each attack's active+animation time before recovery starts.
export const ATTACK_CHAIN = {
  punch1: { durMs: 240, next: 'punch2', knockdown: false },
  punch2: { durMs: 260, next: 'punch3', knockdown: false },
  punch3: { durMs: 320, next: 'punch1', knockdown: true },
};
const HURT_MS = 320, DOWN_MS = 900, GETUP_MS = 400;

export const createState = () => ({ state: 'idle', until: 0, combo: 0, comboDeadline: 0 });
export const isActionable = (s) => s.state === 'idle' || s.state === 'walk';

export function tick(s, now) {
  if (s.until && now >= s.until) {
    if (s.state === 'down') return { ...s, state: 'getup', until: now + GETUP_MS };
    if (s.state in ATTACK_CHAIN)
      return { ...s, state: 'idle', until: 0 }; // comboDeadline survives → chain window
    if (s.state === 'getup' || s.state === 'hurt' || s.state === 'jumpkick' || s.state === 'jump')
      return { ...s, state: 'idle', until: 0 };
  }
  return s;
}

export function tryAttack(s, cfg, now) {
  if (s.state === 'jump') return { ...s, state: 'jumpkick' }; // until managed by jump landing
  if (!isActionable(s)) return s;
  const chainNext = now <= s.comboDeadline ? s.combo : 0;
  const name = ['punch1', 'punch2', 'punch3'][chainNext];
  const def = ATTACK_CHAIN[name];
  return {
    ...s, state: name, until: now + def.durMs,
    combo: (chainNext + 1) % 3,
    comboDeadline: now + def.durMs + cfg.comboWindowMs,
  };
}

export function tryJump(s, now) {
  if (!isActionable(s)) return s;
  return { ...s, state: 'jump', until: 0, combo: 0, comboDeadline: 0 };
}

export function applyHurt(s, now) {
  if (s.state === 'down' || s.state === 'getup') return s; // invulnerable
  return { ...s, state: 'hurt', until: now + HURT_MS, combo: 0, comboDeadline: 0 };
}

export function applyKnockdown(s, now) {
  if (s.state === 'down' || s.state === 'getup') return s;
  return { ...s, state: 'down', until: now + DOWN_MS, combo: 0, comboDeadline: 0 };
}
```

- [ ] **Step 4: Run** → PASS  *(note: `jump`'s `until` is 0 — landing is resolved by the entity's z-physics, which calls `tick` with a forced idle via `landJump` below; if tests demand it, add `export const landJump = (s, now) => (s.state === 'jump' || s.state === 'jumpkick') ? { ...s, state: 'idle', until: 0 } : s;` and cover it.)*
- [ ] **Step 5: Commit** — `git commit -m "feat: action state machine"`

### Task C3: `src/logic/combat.js`

- [ ] **Step 1: Write `tests/logic/combat.test.js` (failing)**

```js
import { describe, it, expect } from 'vitest';
import { attackHits, resolveHit } from '../../src/logic/combat.js';

const attacker = { x: 100, y: 500, facing: 1, w: 90 };
const target = (x, y) => ({ x, y, hurtW: 70 });

describe('attackHits', () => {
  it('hits an enemy in front within reach and depth tolerance', () => {
    expect(attackHits(attacker, target(190, 510), 45)).toBe(true);
  });
  it('misses an enemy behind', () => {
    expect(attackHits(attacker, target(20, 500), 45)).toBe(false);
  });
  it('misses an enemy on a distant depth line', () => {
    expect(attackHits(attacker, target(190, 580), 45)).toBe(false);
  });
  it('respects facing left', () => {
    expect(attackHits({ ...attacker, facing: -1 }, target(20, 500), 45)).toBe(true);
  });
});

describe('resolveHit', () => {
  it('returns damage and knockback away from attacker', () => {
    const r = resolveHit({ damage: 10, knockdown: false, facing: 1 });
    expect(r).toEqual({ damage: 10, knockdown: false, knockbackX: 140 });
  });
  it('knockdown hits push harder', () => {
    const r = resolveHit({ damage: 14, knockdown: true, facing: -1 });
    expect(r).toEqual({ damage: 14, knockdown: true, knockbackX: -320 });
  });
});
```

- [ ] **Step 2: Run** → FAIL
- [ ] **Step 3: Implement `src/logic/combat.js`**

```js
// Attacker reach box extends `w` px in front of them from their center.
export function attackHits(attacker, target, depthTolerance) {
  if (Math.abs(attacker.y - target.y) > depthTolerance) return false;
  const dx = (target.x - attacker.x) * attacker.facing;
  return dx > 0 && dx <= attacker.w + target.hurtW / 2;
}

export function resolveHit({ damage, knockdown, facing }) {
  return { damage, knockdown, knockbackX: (knockdown ? 320 : 140) * facing };
}
```

- [ ] **Step 4: Run** → PASS
- [ ] **Step 5: Commit** — `git commit -m "feat: combat hit detection"`

### Task C4: `src/logic/enemyAi.js`

- [ ] **Step 1: Write `tests/logic/enemyAi.test.js` (failing)**

```js
import { describe, it, expect } from 'vitest';
import { decide } from '../../src/logic/enemyAi.js';

const me = (over = {}) => ({ x: 400, y: 500, attackReadyAt: 0, ...over });
const player = { x: 600, y: 520 };

describe('enemy decide', () => {
  it('approaches when far from player', () => {
    const d = decide(me(), player, { attackersActive: 0, now: 1000 });
    expect(d.type).toBe('move');
    expect(d.dx).toBeGreaterThan(0);
  });
  it('attacks when in range, aligned, slot free, cooldown ready', () => {
    const d = decide(me({ x: 520, y: 515 }), player, { attackersActive: 1, now: 1000 });
    expect(d.type).toBe('attack');
  });
  it('holds (no attack) when 2 attackers already active', () => {
    const d = decide(me({ x: 520, y: 515 }), player, { attackersActive: 2, now: 1000 });
    expect(d.type).not.toBe('attack');
  });
  it('waits for cooldown', () => {
    const d = decide(me({ x: 520, y: 515, attackReadyAt: 2000 }), player, { attackersActive: 0, now: 1000 });
    expect(d.type).not.toBe('attack');
  });
  it('aligns depth before attacking', () => {
    const d = decide(me({ x: 520, y: 640 }), player, { attackersActive: 0, now: 1000 });
    expect(d.type).toBe('move');
    expect(d.dy).toBeLessThan(0);
  });
});
```

- [ ] **Step 2: Run** → FAIL
- [ ] **Step 3: Implement `src/logic/enemyAi.js`**

```js
import { DEPTH_TOLERANCE } from '../constants.js';

const ATTACK_RANGE = 120; // px in front of player

// Returns {type:'move',dx,dy} unit-ish direction, {type:'attack'}, or {type:'wait'}.
export function decide(me, player, { attackersActive, now }) {
  const dx = player.x - me.x, dy = player.y - me.y;
  const inRange = Math.abs(dx) <= ATTACK_RANGE;
  const aligned = Math.abs(dy) <= DEPTH_TOLERANCE * 0.8;
  if (inRange && aligned) {
    if (attackersActive < 2 && now >= me.attackReadyAt) return { type: 'attack' };
    return { type: 'wait' };
  }
  return {
    type: 'move',
    dx: inRange ? 0 : Math.sign(dx),
    dy: aligned ? 0 : Math.sign(dy),
  };
}
```

- [ ] **Step 4: Run** → PASS
- [ ] **Step 5: Commit** — `git commit -m "feat: enemy AI decisions"`

### Task C5: `src/logic/waves.js`

- [ ] **Step 1: Write `tests/logic/waves.test.js` (failing)**

```js
import { describe, it, expect } from 'vitest';
import { createProgress, waveCleared, currentWave, isStageComplete } from '../../src/logic/waves.js';

const stage = {
  sections: [
    { scrollX: 0, waves: [[{ kind: 'bully', count: 2 }], [{ kind: 'bully', count: 3 }]] },
    { scrollX: 1280, waves: [[{ kind: 'bruiser', count: 1 }, { kind: 'bully', count: 2 }]] },
  ],
};

describe('wave progression', () => {
  it('starts at section 0 wave 0', () => {
    const p = createProgress();
    expect(currentWave(stage, p)).toEqual([{ kind: 'bully', count: 2 }]);
  });
  it('advances waves within a section, then signals scroll', () => {
    let p = waveCleared(stage, createProgress());
    expect(p.scrollPending).toBe(false);
    expect(currentWave(stage, p)).toEqual([{ kind: 'bully', count: 3 }]);
    p = waveCleared(stage, p);
    expect(p.scrollPending).toBe(true);   // section done → GO arrow
    expect(p.section).toBe(1);
  });
  it('completes the stage after the last wave', () => {
    let p = createProgress();
    p = waveCleared(stage, p); p = waveCleared(stage, p); p = waveCleared(stage, p);
    expect(isStageComplete(stage, p)).toBe(true);
  });
});
```

- [ ] **Step 2: Run** → FAIL
- [ ] **Step 3: Implement `src/logic/waves.js`**

```js
export const createProgress = () => ({ section: 0, wave: 0, scrollPending: false, done: false });

export const currentWave = (stage, p) =>
  p.done ? null : stage.sections[p.section].waves[p.wave];

export function waveCleared(stage, p) {
  const sec = stage.sections[p.section];
  if (p.wave + 1 < sec.waves.length)
    return { ...p, wave: p.wave + 1, scrollPending: false };
  if (p.section + 1 < stage.sections.length)
    return { ...p, section: p.section + 1, wave: 0, scrollPending: true };
  return { ...p, done: true, scrollPending: false };
}

export const isStageComplete = (stage, p) => p.done;
```

- [ ] **Step 4: Run** → PASS
- [ ] **Step 5: Commit** — `git commit -m "feat: wave progression logic"`

### Task C6: Config data

**Files:** Create `src/config/characters.js`, `src/config/stage1.js`

- [ ] **Step 1: `src/config/characters.js`** (stats read off the select-screen bars in V1)

```js
export const CHARACTERS = [
  { key: 'wetguy',   name: 'WET GUY',  stats: { power: 4, speed: 2, technique: 3 } },
  { key: 'gully',    name: 'GULLY',    stats: { power: 3, speed: 4, technique: 2 } },
  { key: 'mrstevie', name: 'MRSTEVIE', stats: { power: 3, speed: 3, technique: 4 } },
  { key: 'hemi',     name: 'HEMI',     stats: { power: 4, speed: 3, technique: 3 } },
];
```
*(During Task B2, re-check the actual bar lengths on the select still and correct these numbers to match the footage.)*

- [ ] **Step 2: `src/config/stage1.js`**

```js
// School hallway. Background is 3840 wide; each section locks the camera at scrollX.
export const STAGE1 = {
  backgroundKey: 'bg_school',
  worldWidth: 3840,
  timeLimitSec: 99,
  sections: [
    { scrollX: 0,    waves: [[{ kind: 'bully', count: 2 }], [{ kind: 'bully', count: 3 }]] },
    { scrollX: 1280, waves: [[{ kind: 'bully', count: 3 }], [{ kind: 'bully', count: 4 }]] },
    { scrollX: 2560, waves: [[{ kind: 'bully', count: 2 }], [{ kind: 'bruiser', count: 1 }, { kind: 'bully', count: 2 }]] },
  ],
};
```

- [ ] **Step 3: Commit** — `git commit -m "feat: character and stage config"`

---

## Phase D — Scenes & Entities (Phaser layer)

Each task here ends with a visual verification in the running dev server (browser pane: navigate, screenshot, check console clean) before commit.

### Task D1: BootScene + main.js scene wiring

**Files:** Create `src/scenes/BootScene.js`; modify `src/main.js`

- [ ] **Step 1: `src/scenes/BootScene.js`**

```js
import Phaser from 'phaser';
import { GAME_W, GAME_H } from '../constants.js';
import manifest from '../../assets/manifest.json';

export default class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }
  preload() {
    const bar = this.add.rectangle(GAME_W / 2, GAME_H / 2, 4, 24, 0xff8800);
    this.load.on('progress', (v) => bar.setSize(600 * v, 24));
    this.load.on('loaderror', (file) => {
      this.add.text(GAME_W / 2, GAME_H / 2 + 60, `ASSET FAILED: ${file.key}`,
        { fontFamily: 'monospace', fontSize: 24, color: '#f00' }).setOrigin(0.5);
    });
    for (const [key, url] of Object.entries(manifest.images)) this.load.image(key, url);
    for (const [key, [png, json]] of Object.entries(manifest.atlases)) this.load.atlas(key, png, json);
  }
  create() {
    // Register animations from atlas frame names: "<anim>_<i>" → anim "<atlas>/<anim>".
    for (const atlasKey of Object.keys(manifest.atlases)) {
      const names = this.textures.get(atlasKey).getFrameNames();
      const groups = {};
      for (const n of names) {
        const m = n.match(/^(.+)_(\d+)$/);
        const g = m ? m[1] : n;
        (groups[g] ??= []).push(n);
      }
      for (const [anim, frames] of Object.entries(groups)) {
        this.anims.create({
          key: `${atlasKey}/${anim}`,
          frames: frames.sort().map((f) => ({ key: atlasKey, frame: f })),
          frameRate: anim === 'walk' ? 8 : 10,
          repeat: anim === 'idle' || anim === 'walk' ? -1 : 0,
        });
      }
    }
    this.scene.start('Title');
  }
}
```

- [ ] **Step 2:** Update `src/main.js` — remove PlaceholderScene, register `[BootScene, TitleScene, SelectScene, GameScene, HudScene]` (import stubs added as the scenes land; keep the list matching what exists at each commit).
- [ ] **Step 3:** Verify in browser: loading bar, no load errors, lands on Title (stub ok). Commit.

### Task D2: TitleScene

**Files:** Create `src/scenes/TitleScene.js`

- [ ] **Step 1:**

```js
import Phaser from 'phaser';
import { GAME_W, GAME_H } from '../constants.js';

export default class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }
  create() {
    this.add.image(GAME_W / 2, GAME_H / 2, 'bg_title').setDisplaySize(GAME_W, GAME_H);
    const press = this.add.text(GAME_W / 2, GAME_H - 90, 'PRESS START',
      { fontFamily: 'monospace', fontSize: 40, color: '#ffcc00', stroke: '#000', strokeThickness: 6 }).setOrigin(0.5);
    this.tweens.add({ targets: press, alpha: 0, duration: 500, yoyo: true, repeat: -1 });
    this.input.keyboard.on('keydown-ENTER', () => this.scene.start('Select'));
    this.input.keyboard.on('keydown-SPACE', () => this.scene.start('Select'));
  }
}
```

- [ ] **Step 2:** Verify: hero-shot bg + flashing text; Enter advances. Commit.

### Task D3: SelectScene

**Files:** Create `src/scenes/SelectScene.js`

- [ ] **Step 1:**

```js
import Phaser from 'phaser';
import { GAME_W, GAME_H } from '../constants.js';
import { CHARACTERS } from '../config/characters.js';

// The select background IS the authentic still (fighters + stat bars baked in).
// We overlay a moving 1P cursor frame over the 4 fighter slots.
const SLOT_XS = [200, 493, 787, 1080]; // center-x of each fighter on bg_select — tune to the real still
const SLOT_Y = 360, SLOT_W = 240, SLOT_H = 420;

export default class SelectScene extends Phaser.Scene {
  constructor() { super('Select'); }
  create() {
    this.add.image(GAME_W / 2, GAME_H / 2, 'bg_select').setDisplaySize(GAME_W, GAME_H);
    this.idx = 2; // default MRSTEVIE
    this.cursor = this.add.rectangle(SLOT_XS[this.idx], SLOT_Y, SLOT_W, SLOT_H)
      .setStrokeStyle(5, 0x33ccff).setFillStyle(0, 0);
    this.tweens.add({ targets: this.cursor, alpha: 0.35, duration: 400, yoyo: true, repeat: -1 });
    this.input.keyboard.on('keydown-LEFT', () => this.move(-1));
    this.input.keyboard.on('keydown-RIGHT', () => this.move(1));
    const start = () => this.scene.start('Game', { character: CHARACTERS[this.idx] });
    this.input.keyboard.on('keydown-ENTER', start);
    this.input.keyboard.on('keydown-SPACE', start);
    this.input.keyboard.on('keydown-J', start);
  }
  move(d) {
    this.idx = Phaser.Math.Wrap(this.idx + d, 0, CHARACTERS.length);
    this.cursor.x = SLOT_XS[this.idx];
  }
}
```

- [ ] **Step 2:** Verify against the real still; adjust `SLOT_XS/SLOT_Y/SLOT_W/SLOT_H` to frame the fighters exactly. Commit.

### Task D4: Player entity

**Files:** Create `src/entities/Player.js`

- [ ] **Step 1:**

```js
import Phaser from 'phaser';
import { FLOOR_TOP, FLOOR_BOTTOM, GRAVITY, JUMP_VELOCITY } from '../constants.js';
import { deriveStats } from '../logic/stats.js';
import * as SM from '../logic/stateMachine.js';

const ANIM_FOR = { idle: 'idle', walk: 'walk', punch1: 'punch1', punch2: 'punch2', punch3: 'punch3', jump: 'jump', jumpkick: 'jumpkick', hurt: 'hurt', down: 'down', getup: 'getup' };

export default class Player {
  constructor(scene, character, x, y) {
    this.scene = scene;
    this.key = character.key;
    this.stats = deriveStats(character.stats);
    this.x = x; this.y = y; this.z = 0; this.vz = 0;
    this.facing = 1;
    this.hp = 100; this.maxHp = 100;
    this.sm = SM.createState();
    this.pendingHits = []; // filled on attack start, consumed by GameScene
    this.sprite = scene.add.sprite(x, y, this.key, 'idle_0').setOrigin(0.5, 1);
    this.keys = scene.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,J,K');
  }

  update(now, dtMs) {
    const dt = dtMs / 1000;
    this.sm = SM.tick(this.sm, now);

    const left = this.keys.A.isDown || this.keys.LEFT.isDown;
    const right = this.keys.D.isDown || this.keys.RIGHT.isDown;
    const up = this.keys.W.isDown || this.keys.UP.isDown;
    const down = this.keys.S.isDown || this.keys.DOWN.isDown;

    if (Phaser.Input.Keyboard.JustDown(this.keys.J)) {
      const before = this.sm.state;
      this.sm = SM.tryAttack(this.sm, this.stats, now);
      if (this.sm.state !== before && this.sm.state !== 'jump')
        this.pendingHits.push({ move: this.sm.state, at: now + 90 }); // hit lands 90ms in
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.K)) {
      const before = this.sm.state;
      this.sm = SM.tryJump(this.sm, now);
      if (this.sm.state === 'jump' && before !== 'jump') this.vz = JUMP_VELOCITY;
    }

    // movement only while actionable (or airborne drift)
    const airborne = this.sm.state === 'jump' || this.sm.state === 'jumpkick';
    if (SM.isActionable(this.sm) || airborne) {
      const sp = this.stats.walkSpeed;
      let dx = (right - left), dy = (down - up);
      if (dx) this.facing = dx;
      this.x += dx * sp * dt;
      if (!airborne) this.y = Phaser.Math.Clamp(this.y + dy * sp * 0.6 * dt, FLOOR_TOP, FLOOR_BOTTOM);
      if (!airborne) this.sm = { ...this.sm, state: dx || dy ? 'walk' : 'idle' };
    }

    // jump physics on z axis
    if (airborne) {
      this.vz -= GRAVITY * dt;
      this.z += this.vz * dt;
      if (this.z <= 0) { this.z = 0; this.vz = 0; this.sm = SM.landJump(this.sm, now); }
    }

    this.render();
  }

  takeHit({ damage, knockdown, knockbackX }, now) {
    const before = this.sm.state;
    this.sm = knockdown ? SM.applyKnockdown(this.sm, now) : SM.applyHurt(this.sm, now);
    if (this.sm === undefined || this.sm.state === before) return false; // invulnerable
    this.hp = Math.max(0, this.hp - damage);
    this.x += knockbackX;
    return true;
  }

  render() {
    this.sprite.x = this.x;
    this.sprite.y = this.y - this.z;
    this.sprite.setFlipX(this.facing === -1);
    this.sprite.setDepth(this.y);
    const anim = `${this.key}/${ANIM_FOR[this.sm.state] ?? 'idle'}`;
    if (this.sprite.anims.currentAnim?.key !== anim && this.scene.anims.exists(anim))
      this.sprite.play(anim);
  }
}
```

*(Requires adding `landJump` to stateMachine.js per Task C2 note — add it with a test if not already present.)*

- [ ] **Step 2:** Temporary: make GameScene stub spawn a Player on the school bg so movement/jump/combo anims can be felt. Verify: 8-way movement clamped to floor band, facing flips, combo chains, jump arcs. Commit.

### Task D5: Enemy + Boss entities

**Files:** Create `src/entities/Enemy.js`, `src/entities/Boss.js`

- [ ] **Step 1: `src/entities/Enemy.js`**

```js
import Phaser from 'phaser';
import { FLOOR_TOP, FLOOR_BOTTOM } from '../constants.js';
import * as SM from '../logic/stateMachine.js';
import { decide } from '../logic/enemyAi.js';

const CFG = { comboWindowMs: 0, attackRecoveryMs: 400 };

export default class Enemy {
  constructor(scene, x, y, texKey = 'bully', hp = 40, damage = 8, speed = 150) {
    this.scene = scene; this.texKey = texKey;
    this.x = x; this.y = Phaser.Math.Clamp(y, FLOOR_TOP, FLOOR_BOTTOM);
    this.facing = -1; this.hp = hp; this.maxHp = hp;
    this.damage = damage; this.speed = speed;
    this.sm = SM.createState();
    this.attackReadyAt = 0;
    this.pendingHits = [];
    this.sprite = scene.add.sprite(x, y, texKey, 'idle_0').setOrigin(0.5, 1);
  }

  get attacking() { return this.sm.state.startsWith('punch'); }

  update(now, dtMs, player, attackersActive) {
    const dt = dtMs / 1000;
    this.sm = SM.tick(this.sm, now);
    if (SM.isActionable(this.sm)) {
      const d = decide({ x: this.x, y: this.y, attackReadyAt: this.attackReadyAt }, player, { attackersActive, now });
      if (d.type === 'attack') {
        this.facing = Math.sign(player.x - this.x) || this.facing;
        this.sm = SM.tryAttack(this.sm, CFG, now);
        this.attackReadyAt = now + 1400;                    // telegraphed pacing
        this.pendingHits.push({ move: 'punch1', at: now + 160 }); // slower windup than player
      } else if (d.type === 'move') {
        if (d.dx) this.facing = d.dx;
        this.x += d.dx * this.speed * dt;
        this.y = Phaser.Math.Clamp(this.y + d.dy * this.speed * 0.6 * dt, FLOOR_TOP, FLOOR_BOTTOM);
        this.sm = { ...this.sm, state: d.dx || d.dy ? 'walk' : 'idle' };
      } else {
        this.sm = { ...this.sm, state: 'idle' };
      }
    }
    this.render();
  }

  takeHit({ damage, knockdown, knockbackX }, now) {
    const before = this.sm.state;
    this.sm = knockdown ? SM.applyKnockdown(this.sm, now) : SM.applyHurt(this.sm, now);
    if (this.sm.state === before) return false;
    this.hp -= damage;
    this.x += knockbackX;
    return true;
  }

  get dead() { return this.hp <= 0 && this.sm.state !== 'down'; } // dies after down anim finishes

  render() {
    this.sprite.x = this.x; this.sprite.y = this.y;
    this.sprite.setFlipX(this.facing === -1);
    this.sprite.setDepth(this.y);
    const map = { punch1: 'attack', punch2: 'attack', punch3: 'attack' };
    const anim = `${this.texKey}/${map[this.sm.state] ?? this.sm.state}`;
    if (this.sprite.anims.currentAnim?.key !== anim && this.scene.anims.exists(anim))
      this.sprite.play(anim);
  }
}
```

- [ ] **Step 2: `src/entities/Boss.js`**

```js
import Enemy from './Enemy.js';

export default class Boss extends Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'bruiser', 160, 14, 120);
  }
}
```

- [ ] **Step 3:** Death handling detail: when `hp <= 0`, force `applyKnockdown`; GameScene removes the enemy (fade sprite) once the down timer expires. Verify with a temporary spawn in GameScene stub: enemy approaches, telegraphs, attacks; dies to 4 combo strings. Commit.

### Task D6: GameScene — world, camera, waves, combat wiring

**Files:** Create `src/scenes/GameScene.js`

- [ ] **Step 1:**

```js
import Phaser from 'phaser';
import { GAME_W, GAME_H, DEPTH_TOLERANCE, FLOOR_TOP, FLOOR_BOTTOM } from '../constants.js';
import { STAGE1 } from '../config/stage1.js';
import Player from '../entities/Player.js';
import Enemy from '../entities/Enemy.js';
import Boss from '../entities/Boss.js';
import { attackHits, resolveHit } from '../logic/combat.js';
import { createProgress, currentWave, waveCleared, isStageComplete } from '../logic/waves.js';

export default class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  create({ character }) {
    this.stage = STAGE1;
    this.add.image(0, 0, this.stage.backgroundKey).setOrigin(0, 0).setDepth(-1000);
    this.cameras.main.setBounds(0, 0, this.stage.worldWidth, GAME_H);

    this.player = new Player(this, character, 300, 580);
    this.enemies = [];
    this.progress = createProgress();
    this.score = 0; this.lives = 3;
    this.timeLeft = this.stage.timeLimitSec;
    this.scrollUnlocked = false;

    this.goArrow = this.add.image(GAME_W - 100, 320, 'ui_go').setScrollFactor(0).setVisible(false).setDepth(5000);
    this.time.addEvent({ delay: 400, loop: true, callback: () => this.goArrow.visible && this.goArrow.setAlpha(this.goArrow.alpha === 1 ? 0.2 : 1) });
    this.time.addEvent({ delay: 1000, loop: true, callback: () => { if (--this.timeLeft <= 0) this.playerDied(); } });

    this.scene.launch('Hud', { player: this.player, scene: this });
    this.spawnWave();
  }

  spawnWave() {
    const wave = currentWave(this.stage, this.progress);
    if (!wave) return;
    const camX = this.stage.sections[this.progress.section].scrollX;
    let i = 0;
    for (const { kind, count } of wave) {
      for (let n = 0; n < count; n++, i++) {
        const fromLeft = i % 2 === 0;
        const x = camX + (fromLeft ? -60 : GAME_W + 60);
        const y = Phaser.Math.Between(FLOOR_TOP + 20, FLOOR_BOTTOM - 20);
        this.enemies.push(kind === 'bruiser' ? new Boss(this, x, y) : new Enemy(this, x, y));
      }
    }
  }

  update(now, dtMs) {
    this.player.update(now, dtMs);
    const attackersActive = this.enemies.filter((e) => e.attacking).length;
    for (const e of this.enemies) e.update(now, dtMs, this.player, attackersActive);

    this.resolvePendingHits(now);
    this.reapDead(now);
    this.checkWaveState();
    this.clampAndScroll();

    if (this.player.hp <= 0) this.playerDied();
  }

  resolvePendingHits(now) {
    // player → enemies
    for (const hit of this.player.pendingHits.filter((h) => now >= h.at)) {
      const kd = hit.move === 'punch3' || hit.move === 'jumpkick';
      const dmg = kd ? this.player.stats.kickDamage : this.player.stats.punchDamage;
      const atk = { x: this.player.x, y: this.player.y, facing: this.player.facing, w: 95 };
      for (const e of this.enemies) {
        if (attackHits(atk, { x: e.x, y: e.y, hurtW: 70 }, DEPTH_TOLERANCE)) {
          if (e.takeHit(resolveHit({ damage: dmg, knockdown: kd, facing: this.player.facing }), now)) {
            this.score += dmg * 10;
            this.spark(e.x, e.y - 100);
          }
        }
      }
    }
    this.player.pendingHits = this.player.pendingHits.filter((h) => now < h.at);

    // enemies → player
    for (const e of this.enemies) {
      for (const hit of e.pendingHits.filter((h) => now >= h.at)) {
        const atk = { x: e.x, y: e.y, facing: e.facing, w: 85 };
        if (attackHits(atk, { x: this.player.x, y: this.player.y, hurtW: 70 }, DEPTH_TOLERANCE)) {
          if (this.player.takeHit(resolveHit({ damage: e.damage, knockdown: false, facing: e.facing }), now))
            this.spark(this.player.x, this.player.y - 100);
        }
      }
      e.pendingHits = e.pendingHits.filter((h) => now < h.at);
    }
  }

  spark(x, y) {
    const s = this.add.image(x, y, 'ui_hitspark').setDepth(4000);
    this.tweens.add({ targets: s, alpha: 0, scale: 1.6, duration: 180, onComplete: () => s.destroy() });
  }

  reapDead(now) {
    for (const e of this.enemies.filter((e) => e.hp <= 0 && e.sm.state !== 'down')) {
      this.score += 100;
      this.tweens.add({ targets: e.sprite, alpha: 0, duration: 300, onComplete: () => e.sprite.destroy() });
    }
    this.enemies = this.enemies.filter((e) => !(e.hp <= 0 && e.sm.state !== 'down'));
  }

  checkWaveState() {
    if (this.enemies.length > 0) return;
    if (isStageComplete(this.stage, this.progress)) return this.stageClear();
    if (!this.scrollUnlocked) {
      this.progress = waveCleared(this.stage, this.progress);
      if (isStageComplete(this.stage, this.progress)) return this.stageClear();
      if (this.progress.scrollPending) { this.scrollUnlocked = true; this.goArrow.setVisible(true); }
      else this.spawnWave();
    }
  }

  clampAndScroll() {
    const secX = this.stage.sections[this.progress.section].scrollX;
    const cam = this.cameras.main;
    if (this.scrollUnlocked) {
      cam.scrollX = Math.min(Math.max(cam.scrollX, this.player.x - GAME_W / 2), secX);
      if (cam.scrollX >= secX) { this.scrollUnlocked = false; this.goArrow.setVisible(false); this.spawnWave(); }
      this.player.x = Math.max(this.player.x, cam.scrollX + 40);
    } else {
      cam.scrollX = secX;
      this.player.x = Phaser.Math.Clamp(this.player.x, secX + 40, secX + GAME_W - 40);
    }
  }

  playerDied() {
    if (this.ending) return;
    if (--this.lives > 0) {
      this.player.hp = this.player.maxHp;
      this.timeLeft = this.stage.timeLimitSec;
      return;
    }
    this.ending = true;
    this.banner('GAME OVER', '#ff3333');
    this.time.delayedCall(2500, () => { this.scene.stop('Hud'); this.scene.start('Title'); });
  }

  stageClear() {
    if (this.ending) return;
    this.ending = true;
    this.score += this.timeLeft * 50;
    this.banner('STAGE CLEAR!', '#ffcc00');
    this.time.delayedCall(3500, () => { this.scene.stop('Hud'); this.scene.start('Title'); });
  }

  banner(msg, color) {
    this.add.text(GAME_W / 2, GAME_H / 2, msg,
      { fontFamily: 'monospace', fontSize: 72, color, stroke: '#000', strokeThickness: 8 })
      .setOrigin(0.5).setScrollFactor(0).setDepth(6000);
  }
}
```

- [ ] **Step 2:** Verify full loop in browser: waves spawn from edges, camera locks, GO arrow after section clear, walk right scrolls to next section, bruiser wave at the end, STAGE CLEAR banner. Also verify GAME OVER path (let timer run out 3×). Commit.

### Task D7: HudScene

**Files:** Create `src/scenes/HudScene.js`

- [ ] **Step 1:**

```js
import Phaser from 'phaser';
import { GAME_W } from '../constants.js';

// Slice HUD: player slot 1 live, slots 2–4 shown dimmed (co-op arrives later).
export default class HudScene extends Phaser.Scene {
  constructor() { super('Hud'); }
  create({ player, scene }) {
    this.player = player; this.game_ = scene;
    this.add.rectangle(GAME_W / 2, 42, GAME_W, 84, 0x000000, 0.55);
    this.add.image(52, 42, `portrait_${player.key}`).setDisplaySize(64, 64);
    this.add.text(96, 14, player.key.toUpperCase(), { fontFamily: 'monospace', fontSize: 20, color: '#ffcc00' });
    this.barBg = this.add.rectangle(96, 44, 220, 16, 0x550000).setOrigin(0, 0.5);
    this.bar = this.add.rectangle(96, 44, 220, 16, 0xffcc00).setOrigin(0, 0.5);
    this.livesText = this.add.text(96, 58, '×3', { fontFamily: 'monospace', fontSize: 18, color: '#fff' });
    this.scoreText = this.add.text(96, 78 - 90, '', { fontFamily: 'monospace', fontSize: 18, color: '#fff' }); // score right of bar
    this.scoreText.setPosition(330, 36);
    this.timeText = this.add.text(GAME_W / 2, 30, '', { fontFamily: 'monospace', fontSize: 34, color: '#ff8800', stroke: '#000', strokeThickness: 4 }).setOrigin(0.5, 0);
  }
  update() {
    this.bar.width = 220 * Math.max(0, this.player.hp / this.player.maxHp);
    this.livesText.setText(`×${this.game_.lives}`);
    this.scoreText.setText(String(this.game_.score).padStart(6, '0'));
    this.timeText.setText(String(this.game_.timeLeft));
  }
}
```

- [ ] **Step 2:** Verify: bar drains on hits, score climbs, timer counts down, lives update. Compare side-by-side with a V2 HUD frame; adjust colors/positions toward the footage. Commit.

---

## Phase E — Verification & Polish

### Task E1: Full playthrough verification

- [ ] **Step 1:** `npm test` → all logic suites PASS.
- [ ] **Step 2:** Full loop in browser pane: Title → Enter → Select (arrow keys move cursor over all 4, pick each once) → Game. For each character confirm walk speed / damage / combo-window differences are perceptible.
- [ ] **Step 3:** Beat the stage; confirm STAGE CLEAR → Title. Lose on purpose; confirm lives → GAME OVER → Title.
- [ ] **Step 4:** Console: zero errors/warnings. FPS: use Phaser's `game.loop.actualFps` via console — ≥ 55 sustained.
- [ ] **Step 5:** Fix anything found (systematic-debugging skill if non-trivial), commit fixes.

### Task E2: Feel & fidelity pass

- [ ] **Step 1:** Screenshot the running game beside reference frames (school gameplay, HUD). List visible deltas (sprite scale vs background, HUD layout, colors).
- [ ] **Step 2:** Tune: sprite `--height` repack if scale is off, HUD offsets, hit-spark size, knockback distances, enemy pacing.
- [ ] **Step 3:** Commit — `git commit -m "polish: fidelity pass against reference footage"`.
- [ ] **Step 4:** Present to user with screenshots + how to play (`npm run dev`, controls). Invoke superpowers:finishing-a-development-branch.

---

## Self-Review Notes

- **Spec coverage:** title ✅ (D2), select w/ 4 fighters + stats ✅ (D3, C1, C6), school stage ✅ (B2, C6, D6), waves + GO ✅ (C5, D6), mini-boss ✅ (D5, C6 stage data), HUD ✅ (B3, D7), win/lose ✅ (D6), fidelity rule ✅ (Phase B sources everything from footage; two documented last-resort builds: GO arrow, derived poses), tests ✅ (Phase C + E1), 60fps ✅ (E1).
- **Deliberate deferrals (per spec):** sound effects are OUT of the slice (spec lists "sound design beyond basic effects" as later; slice ships silent to keep scope, noted for phase 2), coins/Vegas/co-op/cutscenes/exe out.
- **Known risks:** rembg cutout quality on busy locker backgrounds (mitigation: choose high-contrast frames, manual cleanup passes); select-still slot coordinates are guesses until B2 (D3 explicitly re-tunes); stats in C6 must be re-read from the actual select still.
- **Type consistency check:** `pendingHits` shape `{move, at}` used by Player/Enemy/GameScene ✅; `takeHit(resolveHit(...), now)` signature consistent ✅; state names in `ANIM_FOR`/Enemy `map` match stateMachine states ✅; `landJump` flagged in C2 note and used in D4 ✅.
