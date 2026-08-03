import { TACO_PRESENTATION_V20 } from './tacoPresentationV20.js';

// The V20 taco dominated the screen: a near-full-size sprite wrapped in a
// 224x168 glow, a 240px light beacon and a large floating label. Scale the
// whole marker down together so it still reads as a pickup without covering
// the fight behind it.
export const TACO_PRESENTATION_V26 = Object.freeze({
  ...TACO_PRESENTATION_V20,
  pickupScale: 0.42,
  glowWidth: 104,
  glowHeight: 78,
  glowAlpha: 0.3,
  shadowWidth: 66,
  shadowHeight: 14,
  beaconWidth: 10,
  beaconHeight: 120,
  beaconOffsetY: -54,
  ringWidth: 96,
  ringHeight: 70,
  ringOffsetY: -42,
  labelOffsetY: -96,
  labelFontSize: 15,
});
