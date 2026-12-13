import { Container, Text, useEffect, useState } from 'phaser-jsx';

import { DIFFICULTY, GAME } from '../constants';
import type { Difficulty, SetScore } from '../types';
import { readHighScore, saveHighScore } from '../utils';

export function Score({
  difficulty,
  onReady,
}: {
  difficulty: Difficulty;
  onReady: (setScore: SetScore) => void;
}) {
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(readHighScore(difficulty));

  useEffect(() => {
    if (score > best) {
      setBest(score);
      saveHighScore(difficulty, score);
    }
  }, [score, best, difficulty]);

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

      <Text
        x={GAME.VIEWPORT.WIDTH - 32}
        y={24}
        originX={1}
        depth={GAME.DEPTH.HUD}
        text={DIFFICULTY.PRESETS[difficulty].label.toUpperCase()}
        style={{
          fontFamily: GAME.FONT_FAMILY,
          fontSize: 14,
          color: '#64748b',
          resolution: GAME.RENDER_SCALE,
        }}
      />
    </Container>
  );
}
