import type { BubbleColor } from '../types';

const BUBBLE_RADIUS = 20;

export const VIEWPORT = {
  WIDTH: 800,
  HEIGHT: 600,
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

export const SHOOTER = {
  X: VIEWPORT.WIDTH / 2,
  Y: 566,
  SPEED: 960,
  MAX_ANGLE: (78 * Math.PI) / 180,
  LOADED_OFFSET: 38,
} as const;

export const PREVIEW = {
  X: 700,
  Y: 558,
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
  RED: 0xef4444,
  ORANGE: 0xf97316,
  YELLOW: 0xfacc15,
  GREEN: 0x22c55e,
  BLUE: 0x3b82f6,
  PURPLE: 0xa855f7,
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
