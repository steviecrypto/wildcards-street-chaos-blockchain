# Asset provenance (frame → asset)

All frames referenced live in `scratch/frames/` (regenerate with `tools/extract_frames.ps1`).

| Asset | Source | Method |
|---|---|---|
| backgrounds/school.png | v1 f_0120 (base), poster from f_0165 | clone-stamp fighters out (`scratch/build_school_bg.py`), extended to 3480w: hallway ×3 + stairs terminus |
| backgrounds/title.png | v2 f_0337 | full frame as-is (logo + heroes + coin explosion) |
| backgrounds/select.png | v1 f_0001 | full frame as-is (SELECT YOUR FIGHTER + stats) |
| ui/hitspark.png | v2 f_0145 (studio stage) | warm-brightness key + radial mask |
| ui/go_arrow.png | none in footage | built in HUD style (chunky pixel GO + triangle, orange/black) — documented last-resort |
