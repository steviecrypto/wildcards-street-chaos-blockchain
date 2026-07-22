import { GAME_W } from '../constants.js';
import GameSceneNewestV5 from './GameSceneNewestV5.js';
import SchoolThugV6 from '../entities/SchoolThugV6.js';
import BullyMiniBossV5 from '../entities/BullyMiniBossV5.js';
import MayorBossV2 from '../entities/MayorBossV2.js';
import NyseBossV2 from '../entities/NyseBossV2.js';
import VegasBossV2 from '../entities/VegasBossV2.js';
import { currentWave } from '../logic/waves.js';

const SPAWN_LANES_V6 = [610, 682, 638, 704, 660];

export default class GameSceneNewestV6 extends GameSceneNewestV5 {
  spawnWave() {
    const wave = currentWave(this.stage, this.progress);
    if (!wave) return;
    const camX = this.stage.sections[this.progress.section].scrollX;
    let i = 0;
    for (const { kind, count } of wave) {
      for (let n = 0; n < count; n += 1, i += 1) {
        const fromLeft = i % 2 === 0;
        const x = camX + (fromLeft ? -60 - i * 18 : GAME_W + 60 + i * 18);
        const y = SPAWN_LANES_V6[i % SPAWN_LANES_V6.length];
        let enemy;
        if (kind === 'mayor') enemy = new MayorBossV2(this, x, y);
        else if (kind === 'nyse_boss') enemy = new NyseBossV2(this, x, y);
        else if (kind === 'vegas_boss') enemy = new VegasBossV2(this, x, y);
        else if (kind === 'bruiser') enemy = new BullyMiniBossV5(this, x, y);
        else enemy = new SchoolThugV6(this, x, y, i);
        this.enemies.push(enemy);
      }
    }
  }
}
