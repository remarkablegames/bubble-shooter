import { Container, Text, useEffect, useState } from 'phaser-jsx';

import { DIFFICULTY, GAME, THEME } from '../constants';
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
          color: THEME.TEXT.PRIMARY,
          resolution: GAME.RENDER_SCALE,
          shadow: {
            offsetX: 0,
            offsetY: 2,
            color: THEME.TEXT.SHADOW,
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
          color: THEME.TEXT.SECONDARY,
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
          color: THEME.TEXT.MUTED,
          resolution: GAME.RENDER_SCALE,
        }}
      />
    </Container>
  );
}
