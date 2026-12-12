import Phaser from 'phaser';

import { GAME, KEY } from '../constants';
import type { BubbleColor } from '../types';

export class Bubble extends Phaser.GameObjects.Image {
  readonly color: BubbleColor;
  row = -1;
  col = -1;

  constructor(scene: Phaser.Scene, x: number, y: number, color: BubbleColor) {
    super(scene, x, y, KEY.TEXTURE.BUBBLE[color]);

    this.color = color;
    this.setDisplaySize(GAME.BOARD.BUBBLE_DIAMETER, GAME.BOARD.BUBBLE_DIAMETER);
    this.setDepth(GAME.DEPTH.BOARD);

    scene.add.existing(this);
  }
}
