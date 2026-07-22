// Per-fighter motion feel for the optional Toronto V2 build.
// MrStevie is the reference profile because his source animation is currently
// the cleanest. The other fighters keep distinct weight without changing their
// combat stats or any of the original files.
export const MOVEMENT_PROFILES_V2 = {
  mrstevie: { acceleration: 2100, deceleration: 2800, bobPx: 2, walkAnimScale: 1.05, movementAtlasScale: 0.472 },
  wetguy:   { acceleration: 1850, deceleration: 2350, bobPx: 3, walkAnimScale: 0.95, movementAtlasScale: 0.455 },
  gully:    { acceleration: 2350, deceleration: 3000, bobPx: 2, walkAnimScale: 1.12, movementAtlasScale: 0.48 },
  hemi:     { acceleration: 1700, deceleration: 2250, bobPx: 2, walkAnimScale: 0.90, movementAtlasScale: 0.555 },
};

export const DEFAULT_MOVEMENT_PROFILE_V2 = MOVEMENT_PROFILES_V2.mrstevie;
