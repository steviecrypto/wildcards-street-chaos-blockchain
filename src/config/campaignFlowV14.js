// V14 reorganizes the seven short legacy stages into five full levels.
// Every level follows the school structure: two scrolling combat zones and a
// final locked arena.  Travel and boss-room art now live in one background
// strip, so Toronto naturally enters the Mayor's office and the Vegas Strip
// naturally reaches Caesars Palace.

const zone = (scrollX, title, waves, bossArena = false) => ({
  scrollX,
  title,
  waves,
  bossArena,
});

export const LEVEL1_SCHOOL_V14 = {
  name: 'LEVEL 1 — WESTSIDE HIGH',
  backgroundKey: 'bg_school',
  worldWidth: 3480,
  timeLimitSec: 150,
  sections: [
    zone(0, 'FRONT HALL', [
      [{ kind: 'bully', count: 2 }],
      [{ kind: 'bully', count: 3 }],
    ]),
    zone(1100, 'DETENTION WING', [
      [{ kind: 'bully', count: 3 }],
      [{ kind: 'bully', count: 4 }],
    ]),
    zone(2200, 'BULLY-FREE ZONE', [
      [{ kind: 'bully', count: 3 }],
      [{ kind: 'bruiser', count: 1 }],
    ], true),
  ],
};

export const LEVEL2_PIER_V14 = {
  name: 'LEVEL 2 — OCEAN CITY PIER',
  backgroundKey: 'bg_pier_flow_v14',
  worldWidth: 3840,
  timeLimitSec: 165,
  sections: [
    zone(0, 'BOARDWALK ENTRANCE', [
      [{ kind: 'bully', count: 3 }],
      [{ kind: 'bully', count: 4 }],
    ]),
    zone(1280, 'MIDWAY', [
      [{ kind: 'bully', count: 3 }],
      [{ kind: 'bully', count: 5 }],
    ]),
    zone(2560, 'END OF THE PIER', [
      [{ kind: 'bully', count: 4 }],
      [{ kind: 'bruiser', count: 1 }],
    ], true),
  ],
};

export const LEVEL3_TORONTO_V14 = {
  name: 'LEVEL 3 — TORONTO TAKEOVER',
  backgroundKey: 'bg_toronto_mayor_flow_v14',
  worldWidth: 3840,
  timeLimitSec: 170,
  sections: [
    zone(0, 'KING STREET WEST', [
      [{ kind: 'bully', count: 3 }],
      [{ kind: 'bully', count: 4 }],
    ]),
    zone(1280, 'CITY HALL APPROACH', [
      [{ kind: 'bully', count: 4 }],
      [{ kind: 'bruiser', count: 1 }, { kind: 'bully', count: 2 }],
    ]),
    zone(2560, 'MAYOR\'S OFFICE', [
      [{ kind: 'bully', count: 3 }],
      [{ kind: 'mayor', count: 1 }],
    ], true),
  ],
};

export const LEVEL4_NYSE_V14 = {
  name: 'LEVEL 4 — WALL STREET CRASH',
  backgroundKey: 'bg_nyse_flow_v14',
  worldWidth: 3840,
  timeLimitSec: 175,
  sections: [
    zone(0, 'TRADING FLOOR', [
      [{ kind: 'bully', count: 4 }],
      [{ kind: 'bully', count: 5 }],
    ]),
    zone(1280, 'CLOSING BELL', [
      [{ kind: 'bully', count: 4 }],
      [{ kind: 'bruiser', count: 1 }, { kind: 'bully', count: 3 }],
    ]),
    zone(2560, 'EXECUTIVE FLOOR', [
      [{ kind: 'bully', count: 4 }],
      [{ kind: 'nyse_boss', count: 1 }],
    ], true),
  ],
};

export const LEVEL5_VEGAS_V14 = {
  name: 'FINAL LEVEL — VEGAS JACKPOT',
  backgroundKey: 'bg_vegas_caesars_flow_v14',
  worldWidth: 3840,
  timeLimitSec: 180,
  sections: [
    zone(0, 'LAS VEGAS STRIP', [
      [{ kind: 'bully', count: 4 }],
      [{ kind: 'bully', count: 5 }],
    ]),
    zone(1280, 'CAESARS APPROACH', [
      [{ kind: 'bully', count: 4 }],
      [{ kind: 'bruiser', count: 1 }, { kind: 'bully', count: 4 }],
    ]),
    zone(2560, 'CAESARS PALACE', [
      [{ kind: 'bully', count: 5 }],
      [{ kind: 'vegas_boss', count: 1 }],
    ], true),
  ],
};

export const CAMPAIGN_FLOW_V14 = [
  LEVEL1_SCHOOL_V14,
  LEVEL2_PIER_V14,
  LEVEL3_TORONTO_V14,
  LEVEL4_NYSE_V14,
  LEVEL5_VEGAS_V14,
];

