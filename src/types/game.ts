import { GAME } from '../constants';

export type BubbleColor = keyof typeof GAME.BUBBLE_COLOR_VALUES;

export type Difficulty = 'easy' | 'normal' | 'hard';
