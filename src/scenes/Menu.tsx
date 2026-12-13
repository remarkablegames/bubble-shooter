import Phaser from 'phaser';
import { Fragment, Graphics, Rectangle, render, Text } from 'phaser-jsx';

import { DIFFICULTY, GAME, KEY, THEME } from '../constants';
import type { Difficulty } from '../types';
import { isDifficulty, readHighScore } from '../utils';

interface DifficultyCard {
  background?: Phaser.GameObjects.Rectangle;
  title?: Phaser.GameObjects.Text;
  description?: Phaser.GameObjects.Text;
}

export class Menu extends Phaser.Scene {
  private selectedDifficulty: Difficulty = DIFFICULTY.DEFAULT;
  private hoveredDifficulty?: Difficulty;
  private difficultyCards = new Map<Difficulty, DifficultyCard>();
  private difficultyInfoText!: Phaser.GameObjects.Text;
  private highScoreText!: Phaser.GameObjects.Text;

  constructor() {
    super(KEY.SCENE.MENU);
  }

  create() {
    this.sound.stopByKey(KEY.AUDIO.WIN);
    this.sound.stopByKey(KEY.AUDIO.LOSE);

    this.cameras.main
      .setZoom(GAME.RENDER_SCALE)
      .centerOn(GAME.VIEWPORT.WIDTH / 2, GAME.VIEWPORT.HEIGHT / 2);

    const storedDifficulty: unknown = this.registry.get(
      KEY.REGISTRY.DIFFICULTY,
    );

    this.selectedDifficulty = isDifficulty(storedDifficulty)
      ? storedDifficulty
      : DIFFICULTY.DEFAULT;
    this.hoveredDifficulty = undefined;
    this.difficultyCards.clear();

    const { WIDTH } = GAME.VIEWPORT;

    render(
      <Fragment>
        <Graphics
          ref={(graphics) => {
            this.createBackground(graphics);
          }}
          depth={GAME.DEPTH.BACKGROUND}
        />

        <Text
          x={WIDTH / 2}
          y={108}
          text="Bubble Shooter"
          style={{
            fontFamily: GAME.FONT_FAMILY,
            fontSize: 64,
            fontStyle: 'bold',
            color: THEME.TEXT.PRIMARY,
            resolution: GAME.RENDER_SCALE,
            shadow: {
              offsetX: 0,
              offsetY: 4,
              color: THEME.TEXT.SHADOW,
              blur: 12,
              fill: true,
            },
          }}
          originX={0.5}
          originY={0.5}
          depth={GAME.DEPTH.HUD}
        />

        <Text
          x={WIDTH / 2}
          y={164}
          text="Aim, match, and clear the screen!"
          style={{
            fontFamily: GAME.FONT_FAMILY,
            fontSize: 18,
            color: THEME.TEXT.SECONDARY,
            resolution: GAME.RENDER_SCALE,
          }}
          originX={0.5}
          originY={0.5}
          depth={GAME.DEPTH.HUD}
        />

        <Text
          x={WIDTH / 2}
          y={228}
          text="Choose difficulty:"
          style={{
            fontFamily: GAME.FONT_FAMILY,
            fontSize: 14,
            color: THEME.TEXT.MUTED,
            resolution: GAME.RENDER_SCALE,
          }}
          originX={0.5}
          originY={0.5}
          depth={GAME.DEPTH.HUD}
        />
      </Fragment>,
      this,
    );

    this.createDifficultyCards();
    this.createPlayButton();
    this.selectDifficulty(this.selectedDifficulty, false);
  }

  private createBackground(graphics: Phaser.GameObjects.Graphics) {
    const { WIDTH, HEIGHT } = GAME.VIEWPORT;

    graphics.fillGradientStyle(
      THEME.OCEAN.SURFACE,
      THEME.OCEAN.SURFACE,
      THEME.OCEAN.DEEP,
      THEME.OCEAN.DEEP,
      1,
    );
    graphics.fillRect(0, 0, WIDTH, HEIGHT);

    // Sunlight filtering down through the water.
    graphics.fillStyle(THEME.OCEAN.RAY, 0.045);
    graphics.fillTriangle(330, 0, 500, 0, 120, HEIGHT);
    graphics.fillTriangle(560, 0, 680, 0, 330, HEIGHT);
    graphics.fillTriangle(700, 0, 780, 0, 540, HEIGHT);

    graphics.fillStyle(THEME.OCEAN.SAND, 0.05);
    graphics.fillCircle(WIDTH - 110, 10, 150);

    graphics.fillStyle(THEME.OCEAN.GLOW, 0.08);
    graphics.fillCircle(WIDTH / 2, 280, 300);

    for (let index = 0; index < 90; index++) {
      graphics.fillStyle(THEME.OCEAN.FOAM, Phaser.Math.FloatBetween(0.05, 0.2));

      graphics.fillCircle(
        Phaser.Math.Between(0, WIDTH),
        Phaser.Math.Between(0, HEIGHT),
        Phaser.Math.FloatBetween(0.5, 1.6),
      );
    }

    for (let index = 0; index < 7; index++) {
      graphics.lineStyle(
        Phaser.Math.FloatBetween(1, 2),
        THEME.OCEAN.FOAM,
        Phaser.Math.FloatBetween(0.04, 0.1),
      );

      graphics.strokeCircle(
        Phaser.Math.Between(0, WIDTH),
        Phaser.Math.Between(0, HEIGHT),
        Phaser.Math.FloatBetween(18, 70),
      );
    }
  }

  private createDifficultyCards() {
    const { WIDTH } = GAME.VIEWPORT;
    const cardWidth = 190;
    const cardHeight = 100;
    const gap = 30;
    const totalWidth =
      DIFFICULTY.ORDER.length * cardWidth + (DIFFICULTY.ORDER.length - 1) * gap;
    const startX = (WIDTH - totalWidth) / 2 + cardWidth / 2;
    const cardY = 304;

    for (const difficulty of DIFFICULTY.ORDER) {
      this.difficultyCards.set(difficulty, {});
    }

    const cardElements = DIFFICULTY.ORDER.map((difficulty, index) => {
      const preset = DIFFICULTY.PRESETS[difficulty];
      const x = startX + index * (cardWidth + gap);

      return (
        <Fragment>
          <Rectangle
            x={x}
            y={cardY}
            width={cardWidth}
            height={cardHeight}
            fillColor={THEME.CARD.BASE}
            fillAlpha={1}
            depth={GAME.DEPTH.HUD}
            input={{ useHandCursor: true }}
            ref={(background) => {
              const card = this.difficultyCards.get(difficulty);
              if (card) {
                card.background = background;
              }
            }}
            onPointerOver={() => {
              this.hoveredDifficulty = difficulty;
              this.updateCardStyles();
              this.sound.play(KEY.AUDIO.HOVER, { volume: 0.5 });
            }}
            onPointerOut={() => {
              this.hoveredDifficulty = undefined;
              this.updateCardStyles();
            }}
            onPointerUp={() => {
              this.selectDifficulty(difficulty);
            }}
            originX={0.5}
            originY={0.5}
          />

          <Text
            x={x}
            y={cardY - 18}
            text={preset.label}
            style={{
              fontFamily: GAME.FONT_FAMILY,
              fontSize: 24,
              fontStyle: 'bold',
              color: THEME.TEXT.SECONDARY,
              resolution: GAME.RENDER_SCALE,
            }}
            originX={0.5}
            originY={0.5}
            depth={GAME.DEPTH.HUD + 1}
            ref={(title) => {
              const card = this.difficultyCards.get(difficulty);
              if (card) {
                card.title = title;
              }
            }}
          />

          <Text
            x={x}
            y={cardY + 20}
            text={preset.description}
            style={{
              fontFamily: GAME.FONT_FAMILY,
              fontSize: 13,
              color: THEME.TEXT.MUTED,
              align: 'center',
              resolution: GAME.RENDER_SCALE,
            }}
            originX={0.5}
            originY={0.5}
            depth={GAME.DEPTH.HUD + 1}
            ref={(description) => {
              const card = this.difficultyCards.get(difficulty);
              if (card) {
                card.description = description;
              }
            }}
          />
        </Fragment>
      );
    });

    render(
      <Fragment>
        {cardElements}

        <Text
          x={WIDTH / 2}
          y={374}
          text=""
          style={{
            fontFamily: GAME.FONT_FAMILY,
            fontSize: 14,
            color: THEME.TEXT.SECONDARY,
            resolution: GAME.RENDER_SCALE,
          }}
          originX={0.5}
          originY={0.5}
          depth={GAME.DEPTH.HUD}
          ref={(text) => {
            this.difficultyInfoText = text;
          }}
        />

        <Text
          x={WIDTH / 2}
          y={400}
          text=""
          style={{
            fontFamily: GAME.FONT_FAMILY,
            fontSize: 14,
            color: THEME.TEXT.MUTED,
            resolution: GAME.RENDER_SCALE,
          }}
          originX={0.5}
          originY={0.5}
          depth={GAME.DEPTH.HUD}
          ref={(text) => {
            this.highScoreText = text;
          }}
        />
      </Fragment>,
      this,
    );
  }

  private createPlayButton() {
    const { WIDTH } = GAME.VIEWPORT;
    const buttonY = 464;
    let button!: Phaser.GameObjects.Rectangle;

    render(
      <Fragment>
        <Rectangle
          x={WIDTH / 2}
          y={buttonY}
          width={220}
          height={64}
          fillColor={THEME.OCEAN.CORAL}
          fillAlpha={1}
          depth={GAME.DEPTH.HUD}
          input={{ useHandCursor: true }}
          ref={(background) => {
            button = background;
            background.setStrokeStyle(2, THEME.OCEAN.SAND, 0.8);
          }}
          onPointerOver={() => {
            button.setFillStyle(THEME.OCEAN.CORAL_HOVER);
            this.sound.play(KEY.AUDIO.HOVER, { volume: 0.5 });
          }}
          onPointerOut={() => {
            button.setFillStyle(THEME.OCEAN.CORAL);
          }}
          onPointerUp={() => {
            this.sound.play(KEY.AUDIO.CLICK, { volume: 0.6 });
            this.scene.start(KEY.SCENE.GAME);
          }}
          originX={0.5}
          originY={0.5}
        />

        <Text
          x={WIDTH / 2}
          y={buttonY}
          text="Play"
          style={{
            fontFamily: GAME.FONT_FAMILY,
            fontSize: 24,
            fontStyle: 'bold',
            color: THEME.TEXT.ON_ACCENT,
            resolution: GAME.RENDER_SCALE,
          }}
          originX={0.5}
          originY={0.5}
          depth={GAME.DEPTH.HUD + 1}
        />

        <Text
          x={WIDTH / 2}
          y={556}
          text="Move to aim · Click or tap to shoot"
          style={{
            fontFamily: GAME.FONT_FAMILY,
            fontSize: 14,
            color: THEME.TEXT.DIM,
            resolution: GAME.RENDER_SCALE,
          }}
          originX={0.5}
          originY={0.5}
          depth={GAME.DEPTH.HUD}
        />
      </Fragment>,
      this,
    );
  }

  private selectDifficulty(difficulty: Difficulty, playSound = true) {
    this.selectedDifficulty = difficulty;
    this.registry.set(KEY.REGISTRY.DIFFICULTY, difficulty);

    if (playSound) {
      this.sound.play(KEY.AUDIO.CLICK, { volume: 0.6 });
    }

    this.updateCardStyles();

    const preset = DIFFICULTY.PRESETS[difficulty];

    this.difficultyInfoText.setText(
      [
        `${String(preset.startRows)} starting rows`,
        `${String(preset.colorCount)} colors`,
        `New row every ${String(preset.shotInterval)} shots`,
      ].join(' · '),
    );

    this.highScoreText.setText(
      `High Score: ${String(readHighScore(difficulty))}`,
    );
  }

  private updateCardStyles() {
    for (const difficulty of DIFFICULTY.ORDER) {
      const card = this.difficultyCards.get(difficulty);

      if (!card) {
        continue;
      }

      const { background, title, description } = card;

      if (!background || !title || !description) {
        continue;
      }

      const selected = difficulty === this.selectedDifficulty;
      const hovered = difficulty === this.hoveredDifficulty;
      const fill = selected
        ? THEME.CARD.SELECTED
        : hovered
          ? THEME.CARD.HOVER
          : THEME.CARD.BASE;
      const border = selected
        ? THEME.CARD.SELECTED_BORDER
        : hovered
          ? THEME.CARD.HOVER_BORDER
          : THEME.CARD.BORDER;

      background.setFillStyle(fill).setStrokeStyle(2, border);
      title.setColor(selected ? THEME.TEXT.PRIMARY : THEME.TEXT.SECONDARY);
      description.setColor(selected ? THEME.TEXT.SECONDARY : THEME.TEXT.MUTED);
    }
  }
}
