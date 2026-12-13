import Phaser from 'phaser';

import { GAME, KEY } from '../constants';

export class Boot extends Phaser.Scene {
  constructor() {
    super(KEY.SCENE.BOOT);
  }

  preload() {
    Object.values(KEY.AUDIO)
      .filter((sound) => sound.startsWith('sounds'))
      .forEach((sound) => {
        this.load.audio(sound, sound);
      });
  }

  create() {
    this.createBubbleTextures();
    this.scene.start(KEY.SCENE.GAME);
  }

  private createBubbleTextures() {
    const radius = GAME.BOARD.BUBBLE_RADIUS * GAME.RENDER_SCALE;
    const size = radius * 2;
    const graphics = this.make.graphics({ x: 0, y: 0 }, false);

    for (const color of GAME.BUBBLE_COLOR_LIST) {
      graphics.clear();

      graphics.fillStyle(shade(GAME.BUBBLE_COLOR_VALUES[color], 0.6));
      graphics.fillCircle(radius, radius, radius);

      graphics.fillStyle(GAME.BUBBLE_COLOR_VALUES[color]);
      graphics.fillCircle(radius, radius, radius - GAME.RENDER_SCALE * 2);

      graphics.fillStyle(0xffffff, 0.5);
      graphics.fillCircle(
        radius - radius * 0.3,
        radius - radius * 0.35,
        radius * 0.22,
      );

      graphics.fillStyle(0xffffff, 0.25);
      graphics.fillCircle(
        radius - radius * 0.05,
        radius - radius * 0.12,
        radius * 0.08,
      );

      graphics.generateTexture(KEY.TEXTURE.BUBBLE[color], size, size);
    }

    graphics.destroy();
  }
}

function shade(color: number, factor: number): number {
  const red = Math.floor(((color >> 16) & 0xff) * factor);
  const green = Math.floor(((color >> 8) & 0xff) * factor);
  const blue = Math.floor((color & 0xff) * factor);

  return (red << 16) | (green << 8) | blue;
}
