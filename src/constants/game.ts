import type { BubbleColor } from '../types';
import * as THEME from './theme';

const BUBBLE_RADIUS = 20;

const WIDTH = 800;
const HEIGHT = 600;

/**
 * Internal render scale. The game world stays 800x600, but the canvas is
 * rendered at this multiple so it stays sharp when scaled up by the browser.
 */
export const RENDER_SCALE = 2;

export const VIEWPORT = {
  WIDTH,
  HEIGHT,
  CANVAS_WIDTH: WIDTH * RENDER_SCALE,
  CANVAS_HEIGHT: HEIGHT * RENDER_SCALE,
} as const;

export const BOARD = {
  TOP: 64,
  COLUMNS: 20,
  ROWS: 13,
  START_ROWS: 5,
  BUBBLE_RADIUS,
  BUBBLE_DIAMETER: BUBBLE_RADIUS * 2,
  ROW_HEIGHT: Math.sqrt(3) * BUBBLE_RADIUS,
  DANGER_LINE_Y: 488,
} as const;

export const ROW_DROP = {
  SHOT_INTERVAL: 8,
  DURATION: 320,
} as const;

export const SHOOTER = {
  X: VIEWPORT.WIDTH / 2,
  Y: 566,
  SPEED: 960,
  MAX_ANGLE: (78 * Math.PI) / 180,
  LOADED_OFFSET: 38,
} as const;

export const PREVIEW = {
  X: 700,
  Y: 550,
} as const;

export const AIM = {
  STEP: 10,
  MAX_STEPS: 600,
  DOT_INTERVAL: 2,
  DOT_RADIUS: 2.5,
} as const;

export const SCORE = {
  POP: 10,
  DROP: 25,
} as const;

export const BUBBLE_COLOR_VALUES = {
  RED: THEME.BUBBLE.CORAL,
  ORANGE: THEME.BUBBLE.MANGO,
  YELLOW: THEME.BUBBLE.SUNSHINE,
  GREEN: THEME.BUBBLE.SEAFOAM,
  BLUE: THEME.BUBBLE.LAGOON,
  PURPLE: THEME.BUBBLE.ORCHID,
} as const;

export const BUBBLE_COLOR_LIST: BubbleColor[] = [
  'RED',
  'ORANGE',
  'YELLOW',
  'GREEN',
  'BLUE',
  'PURPLE',
];

export const DEPTH = {
  BACKGROUND: 0,
  DANGER_LINE: 1,
  GUIDE: 2,
  BOARD: 3,
  BARREL: 4,
  CANNON: 5,
  BUBBLE: 6,
  LABEL: 7,
  OVERLAY: 20,
  OVERLAY_TEXT: 21,
  HUD: 30,
} as const;

export const FONT_FAMILY = '"Lucida Grande", Helvetica, Arial, sans-serif';
