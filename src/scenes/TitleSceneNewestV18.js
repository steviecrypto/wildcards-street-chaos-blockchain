import TitleSceneNewestV17 from './TitleSceneNewestV17.js';

export default class TitleSceneNewestV18 extends TitleSceneNewestV17 {
  showStartScreenV16() {
    super.showStartScreenV16();
    for (const child of this.children.list) {
      if (typeof child.text !== 'string') continue;
      if (child.text.includes('NEWEST V17')) {
        child.setText('NEWEST V18  •  FULL-FRAME VIDEO FIXES');
      }
    }
  }
}

