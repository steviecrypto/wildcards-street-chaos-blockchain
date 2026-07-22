# Wildcards: Street Chaos — Vertical Slice Design

**Date:** 2026-07-17
**Status:** Approved pending user review

## Overview

A faithful recreation of "Wildcards: Street Chaos" as seen in two reference videos by
@Hemi137 on X — a pixel-art, side-scrolling arcade beat-'em-up in the style of
Streets of Rage 2 / Final Fight. Four suited fighters (black suits, orange ties)
brawl through waves of enemies.

Reference sources:
- https://x.com/Hemi137/status/2078213556382703924 — school stage gameplay, SELECT YOUR FIGHTER screen, office cutscene
- https://x.com/Hemi137/status/2076968421179146593 — 4-player HUD, Vegas strip stage, hit-spark specials, coin-explosion hero shot

## Vertical Slice Scope (this project)

A complete, playable single-player loop:

1. **Title screen** — four-heroes coin-explosion hero shot, "PRESS START" flashing
2. **Character select** — SELECT YOUR FIGHTER screen with all four playable
   fighters: **Wet Guy, Gully, MrStevie, Hemi**, each with Power/Speed/Technique
   stat bars that actually affect gameplay
3. **Stage: School Hallway** — the Stage 1 footage: lockers, "Respect Focus
   Succeed" posters, detention signs; side-scrolls right through 2–3 combat
   sections with enemy waves
4. **Enemies** — varsity-jacket school bullies (multiple palette variants), plus a
   bruiser mini-boss (big guy, torn white tank top) as the slice's finale
5. **Arcade HUD** — portrait, name, yellow/red health bar, score, ×3 lives, TIME
   counter, matching video #2's layout
6. **Win/lose flow** — STAGE CLEAR on victory; lives → GAME OVER → title screen

Explicitly OUT of the slice (later phases): Vegas stage, co-op (2–4 players),
online play, cutscenes/story, coin pickups, desktop (.exe) packaging, sound design
beyond basic hit/jump/select effects.

## Platform & Stack

- **Runs in the browser** (shareable link, instant iteration). Desktop packaging
  via Electron/Tauri is a later phase; nothing in the slice may block it.
- **Phaser 3** game framework, **Vite** dev server/bundler, **plain JavaScript**.
- **Vitest** for unit tests of pure game logic.

## Art Pipeline

**Fidelity rule (user directive): every asset comes from stills/frames of the
reference videos wherever physically possible.** Backgrounds, sprites, portraits,
UI elements, and fonts are lifted directly from footage; hand-drawing is a last
resort reserved for poses/pieces the footage simply never shows, and must match
the extracted art pixel-for-pixel in style.

Pipeline:

1. Download both X videos (yt-dlp or equivalent), extract all frames (ffmpeg).
2. **Backgrounds:** cleanest school-hallway frames become the stage art,
   extended/tiled horizontally for scrolling. Title and character-select screens
   are rebuilt from their corresponding frames.
3. **Sprites:** characters are cut from frames, edges cleaned, background removed,
   and assembled into small per-action animation sets: idle, walk, 3-hit punch
   combo, jump, jump-kick, hurt, knockdown, get-up.
4. **Constraint:** AI-generated video does not provide clean per-frame animation.
   Each action gets ~2–4 usable poses (period-accurate for retro beat-'em-ups).
   Missing poses are patched/redrawn in matching style. Sprites for all four
   playable fighters are required; enemies reuse one bully base with palette
   swaps.
5. Extracted frames live outside the repo (scratchpad); only finished game assets
   (sprite sheets, backgrounds, portraits) are committed under `assets/`.

## Architecture

```
src/
  main.js               — Phaser game config, scene registration
  scenes/
    BootScene.js        — asset loading, loading bar
    TitleScene.js       — hero shot + PRESS START
    SelectScene.js      — character select, stat display
    GameScene.js        — the stage: world, entities, camera, waves
    HudScene.js         — HUD overlay (runs parallel to GameScene)
  entities/
    Player.js           — player entity; input → state machine → movement/attacks
    Enemy.js            — bully enemy; AI state machine
    Boss.js             — bruiser mini-boss (extends Enemy)
  logic/                — PURE functions, unit-tested, no Phaser imports
    combat.js           — hitbox/hurtbox overlap, damage, knockback vectors
    stateMachine.js     — shared action state machine (idle/walk/attack/hurt/…)
    enemyAi.js          — AI decisions: approach, flank, attack, back off
    waves.js            — wave definitions, spawn triggers, section gating
    stats.js            — Power/Speed/Technique → damage/move-speed/combo-window
  config/
    characters.js       — the 4 fighters: stats, sprite keys, portrait keys
    stage1.js           — school stage: sections, waves, scroll bounds
assets/
  backgrounds/  sprites/  portraits/  ui/  audio/
```

### Core gameplay rules

- **Movement plane:** classic beat-'em-up pseudo-3D. X = left/right, Y = depth
  (up/down walks deeper/closer within a floor band). Render depth-sorted by Y.
  Jump is a separate Z offset on top of the depth position.
- **Combat:** attacks spawn short-lived hitboxes in front of the fighter; overlap
  with an enemy hurtbox on a nearby depth line (|ΔY| ≤ tolerance) scores a hit.
  Hits: hit-spark effect (orange starburst per video #2), hitstun, knockback;
  3rd combo hit and jump kicks knock down. Knocked-down entities are briefly
  invulnerable while getting up.
- **Character stats:** Power scales damage, Speed scales walk speed, Technique
  scales combo window / attack recovery. Values per the select-screen bars.
- **Enemy AI:** state machine — pick a target slot beside/around the player,
  approach, attack when in range with a telegraph delay, retreat after attacking
  or when hurt. Max 2 enemies attacking simultaneously (classic fairness rule).
- **Waves & scrolling:** camera locks during a wave; clearing it shows the
  flashing "GO ➡" arrow and unlocks scrolling to the next section. Final section
  spawns the bruiser mini-boss + minions. Boss defeat → STAGE CLEAR.
- **Player death:** lose a life, respawn with brief invulnerability; 0 lives →
  GAME OVER → title.
- **Controls:** WASD/arrows move, **J** attack, **K** jump, J in air = jump kick.
  Enter/Space = start/confirm. (Gamepad support arrives with co-op phase.)

## Error handling

- Asset load failures surface in BootScene with a visible error rather than a
  black screen.
- The state machine rejects invalid transitions (e.g. attacking while knocked
  down) by design — inputs during locked states are ignored.
- Entities clamp to the floor band and scroll bounds; no physics tunneling
  (arcade-style manual movement, no heavy physics engine).

## Testing

- **Vitest unit tests** for everything in `src/logic/`: hit detection geometry,
  combo timing windows, AI state transitions, wave progression, stat scaling.
- **Playable verification:** the game is run in the browser and exercised
  end-to-end (title → select → fight → clear/game-over) before any milestone is
  called done.

## Success criteria

The slice is done when: all four fighters are selectable and play differently per
their stats; the school stage runs at 60fps in the browser with waves, mini-boss,
HUD, and win/lose flow; the visuals are recognizably "the game from the videos";
and all logic tests pass.
