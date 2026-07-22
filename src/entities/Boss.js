import Enemy from './Enemy.js';

export default class Boss extends Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'bruiser', 160, 14, 120);
  }
}
