export const STAGE5_NYSE_V2 = {
  name: 'STAGE 5 — NYSE',
  backgroundKey: 'bg_nyse_v2',
  worldWidth: 1280,
  timeLimitSec: 99,
  sections: [
    {
      scrollX: 0,
      waves: [
        [{ kind: 'bully', count: 4 }],
        [{ kind: 'nyse_boss', count: 1 }, { kind: 'bully', count: 2 }],
      ],
    },
  ],
};
