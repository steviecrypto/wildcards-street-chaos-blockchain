# Wildcards: Street Chaos — Complete Newest V19

V19 contains all V18 content with a replacement video renderer for both supplied animations.

## Video correction

- Videos now play as native browser video elements rather than Phaser canvas textures.
- `object-fit: contain` guarantees the entire frame remains visible.
- Playback is capped at the original 1280×720 resolution and never enlarged.
- A 90% viewport limit provides an obvious black safety border.
- The intro uses its original downloaded source file.
- Taco Power reads the two-second section directly from Hemi's original video, avoiding another compression pass.
- The smaller padded V18 taco pickup sprite remains active.

## Run on Windows

Extract the ZIP and double-click `RUN-WILDCARDS-NEWEST-V19-WINDOWS.bat`.

Confirm the title and HUD say `NEWEST V19`. V19 uses strict port `5209`.

