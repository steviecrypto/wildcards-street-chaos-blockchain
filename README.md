# Wildcards: Street Chaos

A pixel-art arcade beat-'em-up starring the Wildcards — **Wet Guy, Gully,
MrStevie, and Hemi** — recreated faithfully from reference footage. All art
(backgrounds, sprites, portraits, UI) is extracted directly from the source
videos.

## Play

```bash
npm install
npm run dev        # → http://localhost:5173
```

| Key | Action |
| --- | --- |
| Enter / Space | Start / confirm |
| ← → (or A/D) | Choose fighter · move |
| ↑ ↓ (or W/S) | Move in depth |
| J | Punch (tap 3× for the combo; in air = jump kick) |
| K | Jump |
| L | Kick (slower, knocks down) |
| I | Super move (Wet Guy's tornado — costs a little health) |

Fight through the school hallway: clear each wave, follow the **GO ➡** arrow,
and take down the bruiser at the stairs. Power/Speed/Technique stats change how
each Wildcard plays.

## Develop

```bash
npm test           # Vitest suite for the pure logic core (src/logic)
```

- `src/logic/` — pure, tested game rules (combat, state machine, AI, waves, stats)
- `src/scenes/` — Phaser 3 scenes (Boot, Title, Select, Game, Hud)
- `src/entities/` — Player / Enemy / Boss
- `tools/` + `docs/superpowers/` — asset-extraction pipeline and design docs

## Roadmap (later phases)

Vegas + studio + casino stages · 2–4 player co-op · story cutscenes · sound ·
desktop packaging.
