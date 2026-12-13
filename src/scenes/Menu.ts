import Phaser from 'phaser';

import { DIFFICULTY, GAME, KEY } from '../constants';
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

    background.fillGradientStyle(0x0b1026, 0x0b1026, 0x1e1b4b, 0x1e1b4b, 1);
    background.fillRect(0, 0, WIDTH, HEIGHT);

    for (let index = 0; index < 90; index++) {
      background.fillStyle(0xffffff, Phaser.Math.FloatBetween(0.05, 0.22));
      background.fillCircle(
        Phaser.Math.Between(0, WIDTH),
        Phaser.Math.Between(0, HEIGHT),
        Phaser.Math.FloatBetween(0.5, 1.6),
      );
    }

    background.fillStyle(0x3b82f6, 0.06);
    background.fillCircle(WIDTH / 2, 280, 290);
  }

  private createTitle() {
    const { WIDTH } = GAME.VIEWPORT;

    this.add
      .text(WIDTH / 2, 108, 'Bubble Shooter', {
        fontFamily: GAME.FONT_FAMILY,
        fontSize: 64,
        fontStyle: 'bold',
        color: '#f8fafc',
        resolution: GAME.RENDER_SCALE,
        shadow: {
          offsetX: 0,
          offsetY: 4,
          color: '#000000',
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
        color: '#94a3b8',
        resolution: GAME.RENDER_SCALE,
      })
      .setOrigin(0.5)
      .setDepth(GAME.DEPTH.HUD);

    this.add
      .text(WIDTH / 2, 228, 'Choose difficulty:', {
        fontFamily: GAME.FONT_FAMILY,
        fontSize: 14,
        color: '#64748b',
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
        .rectangle(x, cardY, cardWidth, cardHeight, 0x0f172a)
        .setStrokeStyle(2, 0x334155)
        .setDepth(GAME.DEPTH.HUD)
        .setInteractive({ useHandCursor: true });

      const title = this.add
        .text(x, cardY - 18, preset.label, {
          fontFamily: GAME.FONT_FAMILY,
          fontSize: 24,
          fontStyle: 'bold',
          color: '#e2e8f0',
          resolution: GAME.RENDER_SCALE,
        })
        .setOrigin(0.5)
        .setDepth(GAME.DEPTH.HUD + 1);

      const description = this.add
        .text(x, cardY + 20, preset.description, {
          fontFamily: GAME.FONT_FAMILY,
          fontSize: 13,
          color: '#94a3b8',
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
        color: '#cbd5e1',
        resolution: GAME.RENDER_SCALE,
      })
      .setOrigin(0.5)
      .setDepth(GAME.DEPTH.HUD);

    this.bestText = this.add
      .text(WIDTH / 2, 400, '', {
        fontFamily: GAME.FONT_FAMILY,
        fontSize: 14,
        color: '#64748b',
        resolution: GAME.RENDER_SCALE,
      })
      .setOrigin(0.5)
      .setDepth(GAME.DEPTH.HUD);
  }

  private createPlayButton() {
    const { WIDTH } = GAME.VIEWPORT;
    const buttonY = 464;

    const button = this.add
      .rectangle(WIDTH / 2, buttonY, 220, 64, 0x2563eb)
      .setDepth(GAME.DEPTH.HUD)
      .setInteractive({ useHandCursor: true });

    button.on('pointerover', () => {
      button.setFillStyle(0x3b82f6);
      this.sound.play(KEY.AUDIO.HOVER, { volume: 0.5 });
    });

    button.on('pointerout', () => {
      button.setFillStyle(0x2563eb);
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
        color: '#ffffff',
        resolution: GAME.RENDER_SCALE,
      })
      .setOrigin(0.5)
      .setDepth(GAME.DEPTH.HUD + 1);

    this.add
      .text(WIDTH / 2, 556, 'Move to aim · Click or tap to shoot', {
        fontFamily: GAME.FONT_FAMILY,
        fontSize: 14,
        color: '#64748b',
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

      card.background
        .setFillStyle(selected ? 0x1e3a8a : hovered ? 0x172033 : 0x0f172a)
        .setStrokeStyle(2, selected ? 0x60a5fa : hovered ? 0x475569 : 0x334155);
      card.title.setColor(selected ? '#ffffff' : '#e2e8f0');
      card.description.setColor(selected ? '#bfdbfe' : '#94a3b8');
    }
  }
}
