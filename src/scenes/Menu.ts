import Phaser from 'phaser';

import { DIFFICULTY, GAME, KEY, THEME } from '../constants';
import type { Difficulty } from '../types';
import { isDifficulty, readHighScore } from '../utils';

interface DifficultyCard {
  background: Phaser.GameObjects.Rectangle;
  title: Phaser.GameObjects.Text;
  description: Phaser.GameObjects.Text;
}

export class Menu extends Phaser.Scene {
  private selectedDifficulty: Difficulty = DIFFICULTY.DEFAULT;
  private hoveredDifficulty?: Difficulty;
  private cards = new Map<Difficulty, DifficultyCard>();
  private detailText!: Phaser.GameObjects.Text;
  private bestText!: Phaser.GameObjects.Text;

  constructor() {
    super(KEY.SCENE.MENU);
  }

  create() {
    this.sound.stopByKey(KEY.AUDIO.WIN);
    this.sound.stopByKey(KEY.AUDIO.LOSE);

    this.cameras.main
      .setZoom(GAME.RENDER_SCALE)
      .centerOn(GAME.VIEWPORT.WIDTH / 2, GAME.VIEWPORT.HEIGHT / 2);

    this.createBackground();
    this.createTitle();

    const storedDifficulty: unknown = this.registry.get(
      KEY.REGISTRY.DIFFICULTY,
    );

    this.selectedDifficulty = isDifficulty(storedDifficulty)
      ? storedDifficulty
      : DIFFICULTY.DEFAULT;
    this.hoveredDifficulty = undefined;
    this.cards.clear();

    this.createDifficultyCards();
    this.createPlayButton();
    this.selectDifficulty(this.selectedDifficulty, false);
  }

  private createBackground() {
    const { WIDTH, HEIGHT } = GAME.VIEWPORT;
    const background = this.add.graphics().setDepth(GAME.DEPTH.BACKGROUND);

    background.fillGradientStyle(
      THEME.OCEAN.SURFACE,
      THEME.OCEAN.SURFACE,
      THEME.OCEAN.DEEP,
      THEME.OCEAN.DEEP,
      1,
    );
    background.fillRect(0, 0, WIDTH, HEIGHT);

    // Sunlight filtering down through the water.
    background.fillStyle(THEME.OCEAN.RAY, 0.045);
    background.fillTriangle(330, 0, 500, 0, 120, HEIGHT);
    background.fillTriangle(560, 0, 680, 0, 330, HEIGHT);
    background.fillTriangle(700, 0, 780, 0, 540, HEIGHT);

    background.fillStyle(THEME.OCEAN.SAND, 0.05);
    background.fillCircle(WIDTH - 110, 10, 150);

    background.fillStyle(THEME.OCEAN.GLOW, 0.08);
    background.fillCircle(WIDTH / 2, 280, 300);

    for (let index = 0; index < 90; index++) {
      background.fillStyle(
        THEME.OCEAN.FOAM,
        Phaser.Math.FloatBetween(0.05, 0.2),
      );
      background.fillCircle(
        Phaser.Math.Between(0, WIDTH),
        Phaser.Math.Between(0, HEIGHT),
        Phaser.Math.FloatBetween(0.5, 1.6),
      );
    }

    for (let index = 0; index < 7; index++) {
      background.lineStyle(
        Phaser.Math.FloatBetween(1, 2),
        THEME.OCEAN.FOAM,
        Phaser.Math.FloatBetween(0.04, 0.1),
      );
      background.strokeCircle(
        Phaser.Math.Between(0, WIDTH),
        Phaser.Math.Between(0, HEIGHT),
        Phaser.Math.FloatBetween(18, 70),
      );
    }
  }

  private createTitle() {
    const { WIDTH } = GAME.VIEWPORT;

    this.add
      .text(WIDTH / 2, 108, 'Bubble Shooter', {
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
      })
      .setOrigin(0.5)
      .setDepth(GAME.DEPTH.HUD);

    this.add
      .text(WIDTH / 2, 164, 'Aim, match, and clear the screen!', {
        fontFamily: GAME.FONT_FAMILY,
        fontSize: 18,
        color: THEME.TEXT.SECONDARY,
        resolution: GAME.RENDER_SCALE,
      })
      .setOrigin(0.5)
      .setDepth(GAME.DEPTH.HUD);

    this.add
      .text(WIDTH / 2, 228, 'Choose difficulty:', {
        fontFamily: GAME.FONT_FAMILY,
        fontSize: 14,
        color: THEME.TEXT.MUTED,
        resolution: GAME.RENDER_SCALE,
      })
      .setOrigin(0.5)
      .setDepth(GAME.DEPTH.HUD);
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

    DIFFICULTY.ORDER.forEach((difficulty, index) => {
      const preset = DIFFICULTY.PRESETS[difficulty];
      const x = startX + index * (cardWidth + gap);

      const background = this.add
        .rectangle(x, cardY, cardWidth, cardHeight, THEME.CARD.BASE)
        .setStrokeStyle(2, THEME.CARD.BORDER)
        .setDepth(GAME.DEPTH.HUD)
        .setInteractive({ useHandCursor: true });

      const title = this.add
        .text(x, cardY - 18, preset.label, {
          fontFamily: GAME.FONT_FAMILY,
          fontSize: 24,
          fontStyle: 'bold',
          color: THEME.TEXT.SECONDARY,
          resolution: GAME.RENDER_SCALE,
        })
        .setOrigin(0.5)
        .setDepth(GAME.DEPTH.HUD + 1);

      const description = this.add
        .text(x, cardY + 20, preset.description, {
          fontFamily: GAME.FONT_FAMILY,
          fontSize: 13,
          color: THEME.TEXT.MUTED,
          align: 'center',
          resolution: GAME.RENDER_SCALE,
        })
        .setOrigin(0.5)
        .setDepth(GAME.DEPTH.HUD + 1);

      background.on('pointerover', () => {
        this.hoveredDifficulty = difficulty;
        this.updateCardStyles();
        this.sound.play(KEY.AUDIO.HOVER, { volume: 0.5 });
      });

      background.on('pointerout', () => {
        this.hoveredDifficulty = undefined;
        this.updateCardStyles();
      });

      background.on('pointerup', () => {
        this.selectDifficulty(difficulty);
      });

      this.cards.set(difficulty, { background, title, description });
    });

    this.detailText = this.add
      .text(WIDTH / 2, 374, '', {
        fontFamily: GAME.FONT_FAMILY,
        fontSize: 14,
        color: THEME.TEXT.SECONDARY,
        resolution: GAME.RENDER_SCALE,
      })
      .setOrigin(0.5)
      .setDepth(GAME.DEPTH.HUD);

    this.bestText = this.add
      .text(WIDTH / 2, 400, '', {
        fontFamily: GAME.FONT_FAMILY,
        fontSize: 14,
        color: THEME.TEXT.MUTED,
        resolution: GAME.RENDER_SCALE,
      })
      .setOrigin(0.5)
      .setDepth(GAME.DEPTH.HUD);
  }

  private createPlayButton() {
    const { WIDTH } = GAME.VIEWPORT;
    const buttonY = 464;

    const button = this.add
      .rectangle(WIDTH / 2, buttonY, 220, 64, THEME.OCEAN.CORAL)
      .setStrokeStyle(2, THEME.OCEAN.SAND, 0.8)
      .setDepth(GAME.DEPTH.HUD)
      .setInteractive({ useHandCursor: true });

    button.on('pointerover', () => {
      button.setFillStyle(THEME.OCEAN.CORAL_HOVER);
      this.sound.play(KEY.AUDIO.HOVER, { volume: 0.5 });
    });

    button.on('pointerout', () => {
      button.setFillStyle(THEME.OCEAN.CORAL);
    });

    button.on('pointerup', () => {
      this.sound.play(KEY.AUDIO.CLICK, { volume: 0.6 });
      this.scene.start(KEY.SCENE.GAME);
    });

    this.add
      .text(WIDTH / 2, buttonY, 'Play', {
        fontFamily: GAME.FONT_FAMILY,
        fontSize: 24,
        fontStyle: 'bold',
        color: THEME.TEXT.ON_ACCENT,
        resolution: GAME.RENDER_SCALE,
      })
      .setOrigin(0.5)
      .setDepth(GAME.DEPTH.HUD + 1);

    this.add
      .text(WIDTH / 2, 556, 'Move to aim · Click or tap to shoot', {
        fontFamily: GAME.FONT_FAMILY,
        fontSize: 14,
        color: THEME.TEXT.DIM,
        resolution: GAME.RENDER_SCALE,
      })
      .setOrigin(0.5)
      .setDepth(GAME.DEPTH.HUD);
  }

  private selectDifficulty(difficulty: Difficulty, playSound = true) {
    this.selectedDifficulty = difficulty;
    this.registry.set(KEY.REGISTRY.DIFFICULTY, difficulty);

    if (playSound) {
      this.sound.play(KEY.AUDIO.CLICK, { volume: 0.6 });
    }

    this.updateCardStyles();

    const preset = DIFFICULTY.PRESETS[difficulty];

    this.detailText.setText(
      [
        `${String(preset.startRows)} starting rows`,
        `${String(preset.colorCount)} colors`,
        `New row every ${String(preset.shotInterval)} shots`,
      ].join(' · '),
    );
    this.bestText.setText(`High Score: ${String(readHighScore(difficulty))}`);
  }

  private updateCardStyles() {
    for (const difficulty of DIFFICULTY.ORDER) {
      const card = this.cards.get(difficulty);

      if (!card) {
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

      card.background.setFillStyle(fill).setStrokeStyle(2, border);
      card.title.setColor(selected ? THEME.TEXT.PRIMARY : THEME.TEXT.SECONDARY);
      card.description.setColor(
        selected ? THEME.TEXT.SECONDARY : THEME.TEXT.MUTED,
      );
    }
  }
}
