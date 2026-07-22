// Stage 2: Ocean City Pier — a single-screen night showdown at the end of the
// pier (from the v3 reference footage). No scrolling; waves spawn from both
// edges, ending with the heavy as stand-in boss until Bum's sprites land.
export const STAGE2 = {
  backgroundKey: 'bg_pier',
  worldWidth: 1280,
  timeLimitSec: 99,
  sections: [
    {
      scrollX: 0,
      waves: [
        [{ kind: 'bully', count: 2 }],
        [{ kind: 'bully', count: 4 }],
        [{ kind: 'bruiser', count: 1 }, { kind: 'bully', count: 3 }],
      ],
    },
  ],
};
