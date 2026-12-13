import { KEY } from '../constants';
import type { Difficulty } from '../types';

type SaveRecord = Record<string, unknown>;

export function readHighScore(difficulty: Difficulty): number {
  const save = readSave();
  const highScore = save.highScore;

  if (!isRecord(highScore)) {
    return 0;
  }

  const value = highScore[difficulty];

  return typeof value === 'number' && Number.isFinite(value)
    ? Math.max(0, Math.floor(value))
    : 0;
}

export function saveHighScore(difficulty: Difficulty, score: number): void {
  if (!Number.isFinite(score)) {
    return;
  }

  const value = Math.max(0, Math.floor(score));
  const save = readSave();
  const highScore = isRecord(save.highScore) ? { ...save.highScore } : {};
  const current = highScore[difficulty];

  if (typeof current === 'number' && current >= value) {
    return;
  }

  highScore[difficulty] = value;

  try {
    localStorage.setItem(
      KEY.STORAGE.SAVE,
      JSON.stringify({ ...save, highScore }),
    );
  } catch {
    // Storage can be unavailable; the in-memory score still works.
  }
}

function readSave(): SaveRecord {
  try {
    const value: unknown = JSON.parse(
      localStorage.getItem(KEY.STORAGE.SAVE) ?? '{}',
    );

    return isRecord(value) ? value : {};
  } catch {
    return {};
  }
}

function isRecord(value: unknown): value is SaveRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
