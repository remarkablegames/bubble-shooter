import Phaser from 'phaser';

import { GAME } from './constants';
import * as scenes from './scenes';

new Phaser.Game({
  width: GAME.VIEWPORT.CANVAS_WIDTH,
  height: GAME.VIEWPORT.CANVAS_HEIGHT,
  title: 'Bubble Shooter',
  url: import.meta.env.VITE_APP_HOMEPAGE,
  version: import.meta.env.VITE_APP_VERSION,
  scene: [
    scenes.Boot,
    ...Object.values(scenes).filter((scene) => scene !== scenes.Boot),
  ],
  disableContextMenu: import.meta.env.PROD,
  backgroundColor: '#0b1026',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
});
