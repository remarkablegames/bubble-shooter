import { DIFFICULTY } from '../constants';
import type { Difficulty } from '../types';

export function isDifficulty(value: unknown): value is Difficulty {
  return DIFFICULTY.ORDER.some((difficulty) => difficulty === value);
}
