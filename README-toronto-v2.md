# Toronto V2 — optional build

This is a non-destructive expansion of the original game. No original source or
asset file is replaced.

## Run it

```bash
npm install
npm run dev
```

Open `http://localhost:5173/index-toronto-v2.html`.

To jump directly to a stage for testing, append `?stage=1` through `?stage=7`.
For example: `http://localhost:5173/index-toronto-v2.html?stage=5`.

Production-check this optional entry point with:

```bash
npx vite build --config vite-toronto-v2.config.js
```

## What is different

- Adds Toronto, the Mayor's Office, NYSE, the Las Vegas Strip, and a Caesars
  Palace finale after the original school and pier stages.
- Adds Mayor Doucette as a new final boss.
- Adds separate NYSE and Caesars Palace bosses from the supplied character art.
- Uses a new Bully mini-boss atlas in place of the old V2 bruiser stand-in.
- Adds acceleration and deceleration instead of instant full-speed movement.
- Caps movement delta after a slow frame to avoid visible position jumps.
- Gives every fighter a ground shadow, including a shrinking airborne shadow.
- Uses fixed spawn lanes, enemy-to-enemy separation, and subtle tint variants so
  two enemies do not read as one doubled or ghosted sprite.
- Gives every boss a visible lifebar and MUGEN-style move definition with its
  own active timing, reach, damage, knockdown, recovery, and hit-stop.
- Press F2 during play to inspect hurt boxes, attack reach, depth lanes, pivot
  points, and current states.
- Supports keyboard plus standard gamepads: left stick/D-pad moves; A punches,
  B jumps, X kicks, and Y uses the character's super move.
- Adds safe animation fallback to idle when a character atlas is missing a pose.
- Gives MrStevie, Wet Guy, Gully, and Hemi separate V2 idle + four-frame walk
  atlases while retaining every original attack sheet.
- Gives each fighter slightly different weight through `movementProfilesV2.js`.

## New-file rule

The V2 entry point, scenes, entities, stage configs, motion helper, tests,
backgrounds, and boss atlases all have new filenames. The original game remains
available at `http://localhost:5173/`.
