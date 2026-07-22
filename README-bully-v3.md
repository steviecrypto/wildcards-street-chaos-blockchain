# Bully Mini-Boss V3

This optional entry point keeps every original and V2 file intact while using
the supplied full Bully reference sheet for a substantially larger animation
set.

## Included improvements

- 24-frame transparent atlas
- four-frame idle and six-frame walk cycles
- dedicated heavy-punch, headbutt, and charge animations
- rotating MUGEN-style move definitions with active-hit timing
- chance to block while actionable
- light/heavy hurt, knockdown, get-up, and victory artwork
- retains the V2 smooth movement, enemy separation, shadows, gamepad support,
  seven-stage campaign, and F2 combat-box overlay

## Run

```bash
npm install
npx vite --config vite-toronto-v3.config.js
```

Open `http://localhost:5174/index-toronto-v3.html`.

Use `?stage=1` to jump directly to the school stage containing the Bully.

## Build and test

```bash
npm test
npx vite build --config vite-toronto-v3.config.js
```
