import type { BubbleColor } from '../types';

export const TEXTURE = {
  BUBBLE: {
    RED: 'BubbleRed',
    ORANGE: 'BubbleOrange',
    YELLOW: 'BubbleYellow',
    GREEN: 'BubbleGreen',
    BLUE: 'BubbleBlue',
    PURPLE: 'BubblePurple',
  } satisfies Record<BubbleColor, string>,
} as const;

export const SCENE = {
  BOOT: 'Boot',
  GAME: 'Game',
} as const;

export const STORAGE = {
  HIGH_SCORE: 'org.remarkablegames.bubble-shooter:high-score',
} as const;
