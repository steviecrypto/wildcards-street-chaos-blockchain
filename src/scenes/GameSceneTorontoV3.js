import GameSceneTorontoV2 from './GameSceneTorontoV2.js';
import EnemySmoothV2 from '../entities/EnemySmoothV2.js';
import BullyMiniBossV3 from '../entities/BullyMiniBossV3.js';
import MayorBossV2 from '../entities/MayorBossV2.js';
import NyseBossV2 from '../entities/NyseBossV2.js';
import VegasBossV2 from '../entities/VegasBossV2.js';
import { currentWave } from '../logic/waves.js';

const SPAWN_LANES_V3 = [610, 682, 638, 704, 660];

export default class GameSceneTorontoV3 extends GameSceneTorontoV2 {
  spawnWave() {
    const wave = currentWave(this.stage, this.progress);
    if (!wave) return;
    const camX = this.stage.sections[this.progress.section].scrollX;
    let i = 0;
    for (const { kind, count } of wave) {
      for (let n = 0; n < count; n += 1, i += 1) {
        const fromLeft = i % 2 === 0;
        const x = camX + (fromLeft ? -60 - i * 18 : 1280 + 60 + i * 18);
        const y = SPAWN_LANES_V3[i % SPAWN_LANES_V3.length];
        let enemy;
        if (kind === 'mayor') enemy = new MayorBossV2(this, x, y);
        else if (kind === 'nyse_boss') enemy = new NyseBossV2(this, x, y);
        else if (kind === 'vegas_boss') enemy = new VegasBossV2(this, x, y);
        else if (kind === 'bruiser') enemy = new BullyMiniBossV3(this, x, y);
        else enemy = new EnemySmoothV2(this, x, y, 'bully', 40, 8, 150, i);
        this.enemies.push(enemy);
      }
    }
  }
}
