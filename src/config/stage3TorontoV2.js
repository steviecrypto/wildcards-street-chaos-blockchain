// Toronto waterfront: the new art is intentionally kept in a separate V2
// stage so the original school and pier campaign remains untouched.
export const STAGE3_TORONTO_V2 = {
  name: 'STAGE 3 — TORONTO',
  backgroundKey: 'bg_toronto_v2',
  worldWidth: 1280,
  timeLimitSec: 99,
  sections: [
    {
      scrollX: 0,
      waves: [
        [{ kind: 'bully', count: 3 }],
        [{ kind: 'bully', count: 4 }, { kind: 'bruiser', count: 1 }],
      ],
    },
  ],
};
