import Phaser from 'phaser';
import { GAME_W, FLOOR_TOP, FLOOR_BOTTOM } from '../constants.js';
import GameSceneTorontoV3 from './GameSceneTorontoV3.js';
import EnemySmoothV5 from '../entities/EnemySmoothV5.js';
import BullyMiniBossV5 from '../entities/BullyMiniBossV5.js';
import MayorBossV2 from '../entities/MayorBossV2.js';
import NyseBossV2 from '../entities/NyseBossV2.js';
import VegasBossV2 from '../entities/VegasBossV2.js';
import { currentWave } from '../logic/waves.js';
import { separationCorrections } from '../logic/motionV2.js';

const SPAWN_LANES_V5 = [610, 682, 638, 704, 660];

export default class GameSceneNewestV5 extends GameSceneTorontoV3 {
  spawnWave() {
    const wave = currentWave(this.stage, this.progress);
    if (!wave) return;
    const camX = this.stage.sections[this.progress.section].scrollX;
    let i = 0;
    for (const { kind, count } of wave) {
      for (let n = 0; n < count; n += 1, i += 1) {
        const fromLeft = i % 2 === 0;
        const x = camX + (fromLeft ? -60 - i * 18 : GAME_W + 60 + i * 18);
        const y = SPAWN_LANES_V5[i % SPAWN_LANES_V5.length];
        let enemy;
        if (kind === 'mayor') enemy = new MayorBossV2(this, x, y);
        else if (kind === 'nyse_boss') enemy = new NyseBossV2(this, x, y);
        else if (kind === 'vegas_boss') enemy = new VegasBossV2(this, x, y);
        else if (kind === 'bruiser') enemy = new BullyMiniBossV5(this, x, y);
        else enemy = new EnemySmoothV5(this, x, y, i);
        this.enemies.push(enemy);
      }
    }
  }

  separateEnemies() {
    const live = this.enemies.filter((enemy) => !enemy.dying);
    const corrections = separationCorrections(live, 70, 28);
    for (let i = 0; i < live.length; i += 1) {
      const xStep = Phaser.Math.Clamp(corrections[i].x * 0.16, -1.8, 1.8);
      const yStep = Phaser.Math.Clamp(corrections[i].y * 0.16, -0.7, 0.7);
      live[i].x += xStep;
      live[i].y = Phaser.Math.Clamp(live[i].y + yStep, FLOOR_TOP, FLOOR_BOTTOM);
    }
  }
}
