import type { Difficulty } from '../types';

export interface DifficultyPreset {
  label: string;
  description: string;
  startRows: number;
  shotInterval: number;
  colorCount: number;
}

export const ORDER = [
  'easy',
  'normal',
  'hard',
] as const satisfies readonly Difficulty[];

export const DEFAULT: Difficulty = 'normal';

export const PRESETS: Record<Difficulty, DifficultyPreset> = {
  easy: {
    label: 'Easy',
    description: 'A relaxed pace',
    startRows: 5,
    shotInterval: 12,
    colorCount: 5,
  },

  normal: {
    label: 'Normal',
    description: 'The classic challenge',
    startRows: 5,
    shotInterval: 8,
    colorCount: 6,
  },

  hard: {
    label: 'Hard',
    description: 'Fast drops with no mercy',
    startRows: 6,
    shotInterval: 6,
    colorCount: 6,
  },
};
