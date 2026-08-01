import { GAME_H, GAME_W } from '../constants.js';
import { touchInputV26 } from '../input/TouchInputV26.js';

// On-screen pad for phones: a d-pad on the left, attacks on the right.
// Laid out clear of the HUD bar (y < 88) and the sound / pause buttons in the
// bottom-left corner.
const DPAD = { x: 140, y: 522, radius: 44, gap: 84 };
const ACTION_ORIGIN = { x: 1140, y: 522, radius: 46, gap: 84 };

const DIRECTIONS = [
  { name: 'left', label: '◀', dx: -1, dy: 0 },
  { name: 'right', label: '▶', dx: 1, dy: 0 },
  { name: 'up', label: '▲', dx: 0, dy: -1 },
  { name: 'down', label: '▼', dx: 0, dy: 1 },
];

const ACTIONS = [
  { name: 'punch', label: 'PUNCH', dx: -1, dy: 0, color: 0x33ccff },
  { name: 'kick', label: 'KICK', dx: 1, dy: 0, color: 0xff9c35 },
  { name: 'jump', label: 'JUMP', dx: 0, dy: -1, color: 0x83ffbd },
  { name: 'super', label: 'SUPER', dx: 0, dy: 1, color: 0xffd23f },
];

const DEPTH = 9600;

function makeButton(scene, x, y, radius, color, label, fontSize) {
  const disc = scene.add.circle(x, y, radius, 0x000000, 0.42)
    .setStrokeStyle(3, color, 0.9)
    .setScrollFactor(0)
    .setDepth(DEPTH);
  const text = scene.add.text(x, y, label, {
    fontFamily: 'monospace', fontSize, fontStyle: 'bold',
    color: '#ffffff', stroke: '#000000', strokeThickness: 4,
  }).setOrigin(0.5).setScrollFactor(0).setDepth(DEPTH + 1);

  // A square zone is a more forgiving thumb target than the circle itself.
  const zone = scene.add.zone(x, y, radius * 2.1, radius * 2.1)
    .setScrollFactor(0)
    .setDepth(DEPTH + 2)
    .setInteractive({ useHandCursor: true });

  const setPressed = (pressed) => {
    disc.setFillStyle(0x000000, pressed ? 0.75 : 0.42);
    disc.setScale(pressed ? 0.94 : 1);
  };

  return { disc, text, zone, setPressed };
}

export function createTouchControlsV26(scene) {
  // Multiple fingers at once, so the player can move while attacking.
  scene.input.addPointer(3);
  touchInputV26.reset();

  const parts = [];

  for (const dir of DIRECTIONS) {
    const button = makeButton(
      scene,
      DPAD.x + dir.dx * DPAD.gap,
      DPAD.y + dir.dy * DPAD.gap,
      DPAD.radius, 0xffffff, dir.label, 26,
    );
    const release = () => { touchInputV26.hold(dir.name, false); button.setPressed(false); };
    button.zone.on('pointerdown', () => { touchInputV26.hold(dir.name, true); button.setPressed(true); });
    button.zone.on('pointerup', release);
    button.zone.on('pointerout', release);      // finger slid off the button
    button.zone.on('pointerupoutside', release);
    parts.push(button);
  }

  for (const action of ACTIONS) {
    const button = makeButton(
      scene,
      ACTION_ORIGIN.x + action.dx * ACTION_ORIGIN.gap,
      ACTION_ORIGIN.y + action.dy * ACTION_ORIGIN.gap,
      ACTION_ORIGIN.radius, action.color, action.label, 13,
    );
    button.zone.on('pointerdown', () => { touchInputV26.press(action.name); button.setPressed(true); });
    const release = () => button.setPressed(false);
    button.zone.on('pointerup', release);
    button.zone.on('pointerout', release);
    button.zone.on('pointerupoutside', release);
    parts.push(button);
  }

  // Never leave a direction stuck down if the scene goes away mid-press.
  scene.events.once('shutdown', () => touchInputV26.reset());

  return {
    parts,
    destroy() {
      for (const part of parts) {
        part.disc.destroy();
        part.text.destroy();
        part.zone.destroy();
      }
      touchInputV26.reset();
    },
  };
}

export const TOUCH_LAYOUT_V26 = { DPAD, ACTION_ORIGIN, GAME_W, GAME_H };
