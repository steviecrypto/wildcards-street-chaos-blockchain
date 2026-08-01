// Shared state for the on-screen controls. The pad is drawn by the HUD scene
// but read by the player in the Game scene, and those are separate Phaser
// scenes, so the state lives here rather than on either one.

class TouchInputV26 {
  constructor() {
    this.direction = { left: false, right: false, up: false, down: false };
    this.pulses = new Set();
  }

  hold(name, held) {
    if (name in this.direction) this.direction[name] = held;
  }

  clearDirections() {
    for (const name of Object.keys(this.direction)) this.direction[name] = false;
  }

  press(action) {
    this.pulses.add(action);
  }

  // Attacks are edge-triggered (the keyboard uses JustDown), so a tap has to
  // survive exactly one read and then disappear.
  consumePulses() {
    const pulses = this.pulses;
    this.pulses = new Set();
    return pulses;
  }

  reset() {
    this.clearDirections();
    this.pulses.clear();
  }
}

export const touchInputV26 = new TouchInputV26();

// Show the pad on phones and tablets, not on desktop. ?touch=1 / ?touch=0
// force it either way for testing.
export function isTouchDeviceV26() {
  if (typeof window === 'undefined') return false;
  const forced = new URLSearchParams(window.location.search).get('touch');
  if (forced === '1') return true;
  if (forced === '0') return false;
  return (navigator.maxTouchPoints ?? 0) > 0
    || Boolean(window.matchMedia?.('(pointer: coarse)')?.matches);
}
