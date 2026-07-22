# Wildcards: Street Chaos — Newest V8

V8 contains the complete V7 game: seven stages, every boss and Bully update, regular-foe improvements, rebuilt Gully/Hemi/Wet Guy actions, and MrStevie's smoke knockout super.

## Wet Guy V8 correction

- Replaces the grid slicer with whole-sheet connected-component isolation.
- Removes the neighboring-row head fragments from walk and punch frames.
- Locks all 24 Wet Guy frames to the same ground coordinate.
- Reduces artificial walk bob from 3 pixels to 0.5 pixels.
- Slightly steadies the walk playback rate.
- Preserves the successful kick and knocked-down poses.

## Run on Windows

Extract the entire ZIP, then double-click `RUN-WILDCARDS-NEWEST-V8-WINDOWS.bat`.

Confirm the title and HUD say `NEWEST V8`. V8 uses strict port `5198` so an older server cannot be opened accidentally.

## Controls

- Move: WASD / arrows / gamepad D-pad or left stick
- Punch: J / gamepad A
- Jump: K / gamepad B
- Kick: L / gamepad X
- Super: I / gamepad Y
