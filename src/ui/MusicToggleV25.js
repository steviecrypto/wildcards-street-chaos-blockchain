import { musicServiceV25 } from '../audio/MusicServiceV25.js';

// Small click-or-press-M control that turns the background music on and off.
// Anchor with originX/originY so callers can pin it to any screen corner.
export function createMusicToggleV25(scene, x, y, { originX = 0, originY = 1, depth = 9400 } = {}) {
  const label = scene.add.text(x, y, '', {
    fontFamily: 'monospace', fontSize: 13, fontStyle: 'bold',
    color: '#ffffff', backgroundColor: '#000000b0',
    padding: { x: 8, y: 5 },
    stroke: '#000000', strokeThickness: 3,
  })
    .setOrigin(originX, originY)
    .setScrollFactor(0)
    .setDepth(depth)
    .setInteractive({ useHandCursor: true });

  // Labelled SOUND, not MUSIC: this switch also gates the combat SFX.
  const unsubscribe = musicServiceV25.subscribe((enabled) => {
    label.setText(enabled ? '♪ SOUND: ON  (M)' : '♪ SOUND: OFF  (M)');
    label.setColor(enabled ? '#83ffbd' : '#9aa0a6');
  });

  const toggle = () => musicServiceV25.toggle();
  label.on('pointerdown', toggle);
  scene.input.keyboard?.on('keydown-M', toggle);

  scene.events.once('shutdown', () => {
    unsubscribe();
    scene.input.keyboard?.off('keydown-M', toggle);
  });

  return label;
}
