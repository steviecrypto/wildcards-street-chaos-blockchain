// The four Wildcards. Stats read from the SELECT YOUR FIGHTER screen bars
// (v1 f_0001), then differentiated slightly so each fighter plays differently —
// the footage bars are near-identical (5/3/5-6), which would defeat character
// choice. Deviation documented in tools/README-cuts.md.
export const CHARACTERS = [
  { key: 'wetguy',   name: 'WET GUY',  stats: { power: 5, speed: 3, technique: 4 } },
  { key: 'gully',    name: 'GULLY',    stats: { power: 4, speed: 4, technique: 4 } },
  { key: 'mrstevie', name: 'MRSTEVIE', stats: { power: 4, speed: 3, technique: 5 } },
  { key: 'hemi',     name: 'HEMI',     stats: { power: 5, speed: 4, technique: 3 } },
];
