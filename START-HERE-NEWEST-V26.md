# Wildcards: Street Chaos — V26 MrStevie Motion

V26 layers a MrStevie-only animation upgrade on the active V24 blockchain
edition and its V25 music/title improvements.

## What changes

- MrStevie gets a seven-frame walk cycle.
- All three punch-chain states use dedicated two-frame poses.
- Kick uses knee-up and full-extension poses.
- Jump, jump-kick, hurt, knockdown, and recovery use dedicated poses.
- All frames share a fixed 320×320 source size and ground line, preventing
  vertical bounce, texture scrolling, and body parts wrapping below the sprite.
- MrStevie's smoke-cloud super remains unchanged.

Wet Guy, Gully, Hemi, every foe, every boss, levels, audio, taco power, wallet
connection, `$WILD` holder access, SOL/USDC balance display, and both Vercel API
functions remain on their existing code paths.

## Run locally

From the project folder:

```bash
npm install
npx vite --config vite-newest-v26.config.js
```

Open:

```text
http://localhost:5216/index-newest-v26.html
```

## Build

```bash
npx vite build --config vite-newest-v26.config.js
cp dist-newest-v26/index-newest-v26.html dist-newest-v26/index.html
cp -r assets/. dist-newest-v26/assets/
```

## Vercel settings

- Framework preset: `Other`
- Install command: `npm install`
- Build command:

```text
npx vite build --config vite-newest-v26.config.js && cp dist-newest-v26/index-newest-v26.html dist-newest-v26/index.html && cp -r assets/. dist-newest-v26/assets/
```

- Output directory: `dist-newest-v26`
- Keep the existing `SOLANA_RPC_URL` environment variable.
- Keep `/api/solana-access-v23` and `/api/solana-balances-v22` unchanged.

