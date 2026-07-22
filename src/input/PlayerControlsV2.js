import Phaser from 'phaser';

// Keyboard + standard gamepad controls. Xbox-style mapping:
// A punch, B jump, X kick, Y super. D-pad and left stick both move.
export default class PlayerControlsV2 {
  constructor(scene) {
    this.scene = scene;
    this.keys = scene.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,J,K,L,I');
    this.pad = scene.input.gamepad?.getPad(0) ?? null;
    this.previousButtons = [false, false, false, false];
    scene.input.gamepad?.on('connected', (pad) => { if (!this.pad) this.pad = pad; });
    scene.input.gamepad?.on('disconnected', (pad) => { if (this.pad === pad) this.pad = null; });
  }

  read() {
    const pad = this.pad ?? this.scene.input.gamepad?.getPad(0) ?? null;
    const stickX = Math.abs(pad?.leftStick?.x ?? 0) >= 0.25 ? pad.leftStick.x : 0;
    const stickY = Math.abs(pad?.leftStick?.y ?? 0) >= 0.25 ? pad.leftStick.y : 0;
    const padLeft = pad?.left || stickX < 0;
    const padRight = pad?.right || stickX > 0;
    const padUp = pad?.up || stickY < 0;
    const padDown = pad?.down || stickY > 0;
    const pressed = [0, 1, 2, 3].map((index) => Boolean(pad?.buttons?.[index]?.pressed));
    const justPressed = pressed.map((value, index) => value && !this.previousButtons[index]);
    this.previousButtons = pressed;

    return {
      left: this.keys.A.isDown || this.keys.LEFT.isDown || padLeft,
      right: this.keys.D.isDown || this.keys.RIGHT.isDown || padRight,
      up: this.keys.W.isDown || this.keys.UP.isDown || padUp,
      down: this.keys.S.isDown || this.keys.DOWN.isDown || padDown,
      punch: Phaser.Input.Keyboard.JustDown(this.keys.J) || justPressed[0],
      jump: Phaser.Input.Keyboard.JustDown(this.keys.K) || justPressed[1],
      kick: Phaser.Input.Keyboard.JustDown(this.keys.L) || justPressed[2],
      super: Phaser.Input.Keyboard.JustDown(this.keys.I) || justPressed[3],
      usingGamepad: Boolean(pad),
    };
  }
}
