# MUGEN ideas adopted in Wildcards V2

The `fanyer/mugen` mirror was used as an architecture and tooling reference,
not as a source of copied game content.

## Implemented now

- **Move-local hit definitions:** V2 boss moves keep animation duration, active
  hit time, reach, damage, knockdown, lunge, cooldown, hit-stop, and camera
  feedback together in `bossMovesV2.js`.
- **Animation-driven Bully combat:** the first-stage boss uses his dedicated
  wind-up and heavy-punch impact frames with a later active frame, longer
  recovery, greater reach, knockdown, and stronger hit-stop.
- **Visible boss lifebars:** V2 HUD discovers the active boss and displays its
  name and remaining health.
- **Collision debugging:** press F2 to show hurt boxes, attack reach, depth
  lanes, anchor points, and current action states.
- **Quick stage testing:** append `?stage=1` through `?stage=7` to the V2 URL.
- **Ground shadows:** already enabled for all V2 fighters, echoing MUGEN's
  configurable shadow support.
- **Keyboard and gamepad input:** keyboard remains available; standard gamepads
  use D-pad/left stick plus A punch, B jump, X kick, and Y super.
- **Stable sprite pivots:** every generated movement atlas is bottom-centered
  and scaled back to the original 240px gameplay height.

## Good later candidates

- Remappable keyboard/gamepad controls saved in local storage.
- Training mode with enemy behavior, invulnerability, and hitbox toggles.
- Per-character move files for player attacks, cancels, throws, and supers.
- Sound definitions beside moves: swing, impact, voice, and guard sounds.
- Stage music and loop points.
- Survival and local two-player cooperative modes.
- An atlas inspector that previews frames, pivots, transparent bounds, and
  duplicate images before an asset is accepted.
