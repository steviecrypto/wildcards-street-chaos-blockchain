import { GAME_W } from '../constants.js';
import { WILD_TOKEN_V24, copyWildMintV24 } from '../config/wildTokenV24.js';
import TitleSceneNewestV23 from './TitleSceneNewestV23.js';

const makeButtonV24 = (scene, x, y, width, text, color, onPress) => {
  const panel = scene.add.rectangle(x, y, width, 38, 0x08080b, 0.97)
    .setStrokeStyle(2, color, 1).setInteractive({ useHandCursor: true }).setDepth(82);
  const label = scene.add.text(x, y, text, {
    fontFamily: 'monospace', fontSize: 14, fontStyle: 'bold',
    color: '#ffffff', stroke: '#000000', strokeThickness: 4,
  }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(83);
  panel.on('pointerdown', onPress);
  label.on('pointerdown', onPress);
  return { panel, label };
};

export default class TitleSceneNewestV24 extends TitleSceneNewestV23 {
  showWalletScreenV21() {
    super.showWalletScreenV21();

    this.add.rectangle(GAME_W / 2, 68, 920, 82, 0x000000, 0.98)
      .setStrokeStyle(3, 0xffd23f, 0.95).setDepth(78);
    this.add.text(GAME_W / 2, 43, 'NEWEST V24  •  VERIFIED $WILD ADDRESS', {
      fontFamily: 'monospace', fontSize: 25, fontStyle: 'bold',
      color: '#ffd86b', stroke: '#000', strokeThickness: 7,
    }).setOrigin(0.5).setDepth(79);
    this.add.text(GAME_W / 2, 82, 'GUEST: 1 LEVEL  •  WALLET: 2  •  $WILD HOLDER: ALL 5', {
      fontFamily: 'monospace', fontSize: 16, fontStyle: 'bold',
      color: '#ffffff', stroke: '#000', strokeThickness: 5,
    }).setOrigin(0.5).setDepth(79);

    this.add.rectangle(GAME_W / 2, 320, 930, 112, 0x000000, 0.94)
      .setStrokeStyle(3, 0xffd23f, 0.9).setDepth(80);
    this.add.text(GAME_W / 2, 288, `$WILD MINT / CA: ${WILD_TOKEN_V24.mint}`, {
      fontFamily: 'monospace', fontSize: 15, fontStyle: 'bold',
      color: '#fff2a8', stroke: '#000000', strokeThickness: 5,
    }).setOrigin(0.5).setDepth(81);

    this.copyStatusV24 = this.add.text(GAME_W / 2, 369, WILD_TOKEN_V24.warning, {
      fontFamily: 'monospace', fontSize: 12, fontStyle: 'bold',
      color: '#ffcf66', stroke: '#000000', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(83);

    makeButtonV24(this, GAME_W / 2 - 170, 332, 270, 'COPY FULL $WILD CA', 0x33ccff, async () => {
      try {
        const copied = await copyWildMintV24();
        this.copyStatusV24.setText(copied
          ? 'FULL $WILD ADDRESS COPIED • VERIFY BEFORE USE'
          : `COPY THIS ADDRESS: ${WILD_TOKEN_V24.mint}`
        ).setColor(copied ? '#83ffbd' : '#ffcf66');
      } catch {
        this.copyStatusV24.setText(`COPY THIS ADDRESS: ${WILD_TOKEN_V24.mint}`).setColor('#ffcf66');
      }
    });
    makeButtonV24(this, GAME_W / 2 + 170, 332, 270, 'VIEW VERIFIED SOLSCAN', 0x9d72ff, () => {
      window.open(WILD_TOKEN_V24.explorerUrl, '_blank', 'noopener,noreferrer');
    });

    this.walletStatusV21?.setY(399);
    this.balancePreviewV22?.setY(425);
    this.accessTextV23?.setY(451);
    const moveModeButton = (button, y) => {
      button.panel.setY(y);
      button.heading.setY(y - 14);
      button.subheading.setY(y + 20);
    };
    moveModeButton(this.guestButtonV21, 515);
    moveModeButton(this.walletButtonV21, 610);
    this.helpV21?.setY(680);
  }
}
