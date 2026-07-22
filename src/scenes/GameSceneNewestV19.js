import { TACO_POWERUP_V16 } from '../config/tacoPowerupV16.js';
import { VIDEO_PRESENTATION_V19 } from '../config/videoPresentationV19.js';
import { createHtmlVideoOverlayV19 } from '../ui/HtmlVideoOverlayV19.js';
import GameSceneNewestV18 from './GameSceneNewestV18.js';

export default class GameSceneNewestV19 extends GameSceneNewestV18 {
  playTacoPowerCutsceneV16() {
    this._tacoCutscenePlayingV16 = true;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      this._tacoCutscenePlayingV16 = false;
      this.cameras.main.flash(160, 255, 205, 45, false);
    };

    this.tacoOverlayV19 = createHtmlVideoOverlayV19({
      source: '/assets/reference_v16/hemi_taco_animation_source_v16.mp4',
      muted: false,
      startTimeSec: VIDEO_PRESENTATION_V19.tacoStartSec,
      endTimeSec: VIDEO_PRESENTATION_V19.tacoEndSec,
      onFinish: finish,
    });
    this.time.delayedCall(TACO_POWERUP_V16.cutsceneDurationMs + 900, () => {
      this.tacoOverlayV19?.finish();
    });
    this.events.once('shutdown', () => this.tacoOverlayV19?.finish());
  }
}

