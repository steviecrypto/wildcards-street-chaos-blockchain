// Stage 1: School Hallway. Background strip is 3480 px wide —
// three 1100 px hallway sections, then the staircase terminus (3300–3480).
// Camera locks at each section's scrollX while its waves are alive.
export const STAGE1 = {
  backgroundKey: 'bg_school',
  worldWidth: 3480,
  timeLimitSec: 99,
  sections: [
    { scrollX: 0,    waves: [[{ kind: 'bully', count: 2 }], [{ kind: 'bully', count: 3 }]] },
    { scrollX: 1100, waves: [[{ kind: 'bully', count: 3 }], [{ kind: 'bully', count: 4 }]] },
    { scrollX: 2200, waves: [[{ kind: 'bully', count: 2 }], [{ kind: 'bruiser', count: 1 }, { kind: 'bully', count: 2 }]] },
  ],
};
