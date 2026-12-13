import type { BubbleColor } from '../types';

export const AUDIO = {
  CLICK: 'sounds/click.mp3',
  DROP: 'sounds/drop.mp3',
  HOVER: 'sounds/hover.mp3',
  LAND: 'sounds/land.mp3',
  LOSE: 'sounds/lose.mp3',
  MUSIC: 'music/marimba',
  POP: 'sounds/pop.mp3',
  SHOOT: 'sounds/shoot.mp3',
  WIN: 'sounds/win.mp3',
} as const;

export const REGISTRY = {
  DIFFICULTY: 'difficulty',
} as const;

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
  MENU: 'Menu',
  GAME: 'Game',
} as const;

export const STORAGE = {
  SAVE: 'org.remarkablegames.bubble-shooter',
} as const;
