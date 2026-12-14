import { RENDER_SCALE } from './config';

export const OCEAN = {
  SURFACE: 0x0e7490,
  DEEP: 0x082f49,
  ABYSS: 0x031e2b,
  GLOW: 0x22d3ee,
  FOAM: 0xccfbf1,
  RAY: 0x67e8f9,
  SAND: 0xfde68a,
  CORAL: 0xd94f3d,
  CORAL_HOVER: 0xe8614d,
  DANGER: 0xff6b6b,
} as const;

export const BUBBLE = {
  CORAL: 0xff6b6b,
  MANGO: 0xffa62b,
  SUNSHINE: 0xffd93d,
  SEAFOAM: 0x34d399,
  LAGOON: 0x38bdf8,
  ORCHID: 0xb388ff,
} as const;

export const CARD = {
  BASE: 0x083344,
  HOVER: 0x0e4f5f,
  SELECTED: 0x0e7490,
  BORDER: 0x155e75,
  HOVER_BORDER: 0x22d3ee,
  SELECTED_BORDER: 0x67e8f9,
} as const;

export const CANNON = {
  BASE: 0x083344,
  INNER: 0x0e4f5f,
  BARREL: 0x5eead4,
  BORDER: 0x22d3ee,
} as const;

export const OVERLAY = {
  BACKDROP: 0x031e2b,
  SECONDARY: 0x0e4f5f,
  SECONDARY_HOVER: 0x155e75,
  SECONDARY_BORDER: 0x22d3ee,
} as const;

export const TEXT = {
  PRIMARY: '#f0fdfa',
  SECONDARY: '#bae6fd',
  MUTED: '#67e8f9',
  DIM: '#5eead4',
  ON_ACCENT: '#ffffff',
  SHADOW: '#001a24',
} as const;

export const FONT_FAMILY = '"Lucida Grande", Helvetica, Arial, sans-serif';

export const TEXT_STYLE = {
  fontFamily: FONT_FAMILY,
  padding: { bottom: 4 },
  resolution: RENDER_SCALE,
} as const;

export const CSS = {
  BACKGROUND: '#082f49',
} as const;
