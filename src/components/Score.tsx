import { Container, Text, useEffect, useState } from 'phaser-jsx';

import { GAME, KEY } from '../constants';
import type { SetScore } from '../types';

export function Score({ onReady }: { onReady: (setScore: SetScore) => void }) {
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(readHighScore());

  useEffect(() => {
    if (score > best) {
      setBest(score);
      saveHighScore(score);
    }
  }, [score, best]);

  onReady(setScore);

  return (
    <Container x={16} y={10}>
      <Text
        depth={GAME.DEPTH.HUD}
        text={`Score: ${String(score)}`}
        style={{
          fontFamily: GAME.FONT_FAMILY,
          fontSize: 24,
          color: '#f8fafc',
          resolution: GAME.RENDER_SCALE,
          shadow: {
            offsetX: 0,
            offsetY: 2,
            color: '#000000',
            blur: 6,
            fill: true,
          },
        }}
      />

      <Text
        y={30}
        depth={GAME.DEPTH.HUD}
        text={`Best: ${String(best)}`}
        style={{
          fontFamily: GAME.FONT_FAMILY,
          fontSize: 16,
          color: '#94a3b8',
          resolution: GAME.RENDER_SCALE,
        }}
      />
    </Container>
  );
}

function readHighScore(): number {
  try {
    const value = Number(localStorage.getItem(KEY.STORAGE.HIGH_SCORE));

    return Number.isFinite(value) ? Math.max(0, value) : 0;
  } catch {
    return 0;
  }
}

function saveHighScore(score: number): void {
  try {
    localStorage.setItem(KEY.STORAGE.HIGH_SCORE, String(score));
  } catch {
    // Storage can be unavailable; the in-memory score still works.
  }
}
