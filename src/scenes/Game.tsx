import Phaser from 'phaser';
import { render } from 'phaser-jsx';

import { Score } from '../components';
import { DIFFICULTY, GAME, KEY, THEME } from '../constants';
import { Bubble } from '../gameobjects';
import { Board } from '../systems';
import type { BubbleColor, Difficulty, SetScore } from '../types';
import { isDifficulty } from '../utils';

type Phase = 'ready' | 'shooting' | 'dropping' | 'over';
type Result = 'win' | 'lose';

export class Game extends Phaser.Scene {
  private board!: Board;
  private setScore!: SetScore;
  private phase: Phase = 'ready';
  private aimAngle = 0;
  private currentColor!: BubbleColor;
  private nextColor!: BubbleColor;
  private loadedBubble!: Bubble;
  private nextBubble!: Phaser.GameObjects.Image;
  private projectile?: Bubble;
  private velocity = new Phaser.Math.Vector2();
  private aimGuide!: Phaser.GameObjects.Graphics;
  private cannonBarrel!: Phaser.GameObjects.Rectangle;
  private dropLabel!: Phaser.GameObjects.Text;
  private shotsSinceDrop = 0;
  private difficulty: Difficulty = DIFFICULTY.DEFAULT;
  private palette: BubbleColor[] = [...GAME.BUBBLE_COLOR_LIST];
  private shotInterval: number = GAME.ROW_DROP.SHOT_INTERVAL;

  constructor() {
    super(KEY.SCENE.GAME);
  }

  create() {
    this.playMusic();
    this.sound.play(KEY.AUDIO.POP, { volume: 0.4 });

    this.phase = 'ready';
    this.aimAngle = 0;
    this.shotsSinceDrop = 0;
    this.projectile = undefined;
    this.velocity.set(0, 0);

    const storedDifficulty: unknown = this.registry.get(
      KEY.REGISTRY.DIFFICULTY,
    );

    this.difficulty = isDifficulty(storedDifficulty)
      ? storedDifficulty
      : DIFFICULTY.DEFAULT;
    this.registry.set(KEY.REGISTRY.DIFFICULTY, this.difficulty);

    const preset = DIFFICULTY.PRESETS[this.difficulty];

    this.palette = GAME.BUBBLE_COLOR_LIST.slice(0, preset.colorCount);
    this.shotInterval = preset.shotInterval;

    // The canvas renders at RENDER_SCALE, but the game world stays 800x600.
    this.cameras.main
      .setZoom(GAME.RENDER_SCALE)
      .centerOn(GAME.VIEWPORT.WIDTH / 2, GAME.VIEWPORT.HEIGHT / 2);

    this.createBackground();

    this.board = new Board(this, this.palette);
    const bubbles = this.board.populate(preset.startRows);
    this.animateIntro(bubbles);

    this.createDangerLine();
    this.createCannon();

    this.currentColor = this.pickColor();
    this.nextColor = this.pickColor();
    this.createBubblePreview();
    this.createDropLabel();

    this.aimGuide = this.add.graphics().setDepth(GAME.DEPTH.GUIDE);

    this.createInput();
    this.renderScore();
    this.placeLoadedBubble();
    this.drawAimGuide();
  }

  update(_time: number, delta: number) {
    const projectile = this.projectile;

    if (this.phase !== 'shooting' || !projectile) {
      return;
    }

    const step = Math.min(delta, 1000 / 30) / 1000;
    const radius = GAME.BOARD.BUBBLE_RADIUS;
    const maxX = GAME.VIEWPORT.WIDTH - radius;
    let x = projectile.x + this.velocity.x * step;
    const y = projectile.y + this.velocity.y * step;

    if (x < radius) {
      x = radius;
      this.velocity.x = Math.abs(this.velocity.x);
    } else if (x > maxX) {
      x = maxX;
      this.velocity.x = -Math.abs(this.velocity.x);
    }

    projectile.setPosition(x, y);

    const hit = this.board.getNearestBubble(
      x,
      y,
      GAME.BOARD.BUBBLE_DIAMETER - 3,
    );

    if (hit) {
      this.attachProjectile(hit);
      return;
    }

    if (y <= GAME.BOARD.TOP + radius) {
      this.attachProjectile(null);
    }
  }

  private playMusic() {
    if (this.cache.audio.exists(KEY.AUDIO.MUSIC)) {
      return;
    }

    this.load.audio(
      KEY.AUDIO.MUSIC,
      ['ogg', 'mp3'].map((extension) => `${KEY.AUDIO.MUSIC}.${extension}`),
    );

    this.load.once(`filecomplete-audio-${KEY.AUDIO.MUSIC}`, () => {
      this.sound.play(KEY.AUDIO.MUSIC, { loop: true, volume: 0.5 });
    });

    this.load.start();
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
    background.fillStyle(THEME.OCEAN.RAY, 0.035);
    background.fillTriangle(360, 0, 520, 0, 120, HEIGHT);
    background.fillTriangle(600, 0, 700, 0, 380, HEIGHT);

    background.fillStyle(THEME.OCEAN.GLOW, 0.06);
    background.fillCircle(GAME.SHOOTER.X, GAME.SHOOTER.Y - 20, 250);

    for (let index = 0; index < 70; index++) {
      background.fillStyle(
        THEME.OCEAN.FOAM,
        Phaser.Math.FloatBetween(0.05, 0.2),
      );
      background.fillCircle(
        Phaser.Math.Between(0, WIDTH),
        Phaser.Math.Between(0, HEIGHT - 80),
        Phaser.Math.FloatBetween(0.5, 1.6),
      );
    }

    for (let index = 0; index < 6; index++) {
      background.lineStyle(
        Phaser.Math.FloatBetween(1, 2),
        THEME.OCEAN.FOAM,
        Phaser.Math.FloatBetween(0.04, 0.1),
      );
      background.strokeCircle(
        Phaser.Math.Between(0, WIDTH),
        Phaser.Math.Between(0, HEIGHT - 80),
        Phaser.Math.FloatBetween(18, 70),
      );
    }

    background.fillStyle(THEME.OCEAN.ABYSS, 0.35);
    background.fillRect(0, 0, WIDTH, GAME.BOARD.TOP);
    background.fillStyle(THEME.OCEAN.FOAM, 0.14);
    background.fillRect(0, GAME.BOARD.TOP - 1, WIDTH, 1);
  }

  private createDangerLine() {
    const line = this.add.graphics().setDepth(GAME.DEPTH.DANGER_LINE);

    line.lineStyle(2, THEME.OCEAN.DANGER, 0.42);

    for (let x = 12; x < GAME.VIEWPORT.WIDTH; x += 28) {
      line.lineBetween(
        x,
        GAME.BOARD.DANGER_LINE_Y,
        Math.min(x + 14, GAME.VIEWPORT.WIDTH),
        GAME.BOARD.DANGER_LINE_Y,
      );
    }
  }

  private createCannon() {
    const { X, Y } = GAME.SHOOTER;

    this.add
      .circle(X, Y, 30, THEME.CANNON.BASE, 0.95)
      .setStrokeStyle(3, THEME.CANNON.BORDER)
      .setDepth(GAME.DEPTH.CANNON);

    this.add.circle(X, Y, 20, THEME.CANNON.INNER).setDepth(GAME.DEPTH.CANNON);

    this.cannonBarrel = this.add
      .rectangle(X, Y, 14, 46, THEME.CANNON.BARREL)
      .setOrigin(0.5, 1)
      .setDepth(GAME.DEPTH.BARREL);
  }

  private createBubblePreview() {
    this.add
      .text(GAME.PREVIEW.X, GAME.PREVIEW.Y - 34, 'Next bubble', {
        fontFamily: GAME.FONT_FAMILY,
        fontSize: 14,
        color: THEME.TEXT.SECONDARY,
        resolution: GAME.RENDER_SCALE,
      })
      .setOrigin(0.5)
      .setDepth(GAME.DEPTH.LABEL);

    this.nextBubble = this.add
      .image(GAME.PREVIEW.X, GAME.PREVIEW.Y, KEY.TEXTURE.BUBBLE[this.nextColor])
      .setDisplaySize(GAME.BOARD.BUBBLE_DIAMETER, GAME.BOARD.BUBBLE_DIAMETER)
      .setDepth(GAME.DEPTH.BUBBLE);

    this.loadedBubble = new Bubble(
      this,
      GAME.SHOOTER.X,
      GAME.SHOOTER.Y - GAME.SHOOTER.LOADED_OFFSET,
      this.currentColor,
    );
    this.loadedBubble.setDepth(GAME.DEPTH.BUBBLE);

    this.add
      .text(20, GAME.VIEWPORT.HEIGHT - 16, 'Aim and release to shoot', {
        fontFamily: GAME.FONT_FAMILY,
        fontSize: 14,
        color: THEME.TEXT.DIM,
        resolution: GAME.RENDER_SCALE,
      })
      .setOrigin(0, 0.5)
      .setDepth(GAME.DEPTH.LABEL);
  }

  private createDropLabel() {
    this.dropLabel = this.add
      .text(GAME.VIEWPORT.WIDTH - 20, GAME.VIEWPORT.HEIGHT - 16, '', {
        fontFamily: GAME.FONT_FAMILY,
        fontSize: 14,
        color: THEME.TEXT.DIM,
        resolution: GAME.RENDER_SCALE,
      })
      .setOrigin(1, 0.5)
      .setDepth(GAME.DEPTH.LABEL);

    this.updateDropLabel();
  }

  private animateIntro(bubbles: Bubble[]) {
    bubbles.forEach((bubble, index) => {
      const scale = bubble.scaleX;

      bubble.setScale(0);
      this.tweens.add({
        targets: bubble,
        scaleX: scale,
        scaleY: scale,
        duration: 240,
        delay: index * 4,
        ease: 'Back.easeOut',
      });
    });
  }

  private createInput() {
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.phase !== 'over') {
        this.updateAim(pointer.worldX, pointer.worldY);
      }
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.phase !== 'over') {
        this.updateAim(pointer.worldX, pointer.worldY);
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (this.phase !== 'ready') {
        return;
      }

      this.updateAim(pointer.worldX, pointer.worldY);
      this.shoot();
    });
  }

  private renderScore() {
    render(
      <Score
        difficulty={this.difficulty}
        onReady={(setScore) => {
          this.setScore = setScore;
        }}
      />,
      this,
    );
  }

  private updateAim(x: number, y: number) {
    const deltaX = x - GAME.SHOOTER.X;
    const deltaY = GAME.SHOOTER.Y - y;
    const angle = Math.atan2(deltaX, Math.max(deltaY, 0));

    this.aimAngle = Phaser.Math.Clamp(
      angle,
      -GAME.SHOOTER.MAX_ANGLE,
      GAME.SHOOTER.MAX_ANGLE,
    );

    this.placeLoadedBubble();
    this.drawAimGuide();
  }

  private placeLoadedBubble() {
    const direction = this.getAimDirection();

    this.loadedBubble.setPosition(
      GAME.SHOOTER.X + direction.x * GAME.SHOOTER.LOADED_OFFSET,
      GAME.SHOOTER.Y + direction.y * GAME.SHOOTER.LOADED_OFFSET,
    );

    this.cannonBarrel.setRotation(this.aimAngle);
  }

  private getAimDirection(): Phaser.Math.Vector2 {
    return new Phaser.Math.Vector2(
      Math.sin(this.aimAngle),
      -Math.cos(this.aimAngle),
    );
  }

  private shoot() {
    if (this.phase !== 'ready') {
      return;
    }

    const direction = this.getAimDirection();
    const originX = GAME.SHOOTER.X + direction.x * GAME.SHOOTER.LOADED_OFFSET;
    const originY = GAME.SHOOTER.Y + direction.y * GAME.SHOOTER.LOADED_OFFSET;

    this.sound.play(KEY.AUDIO.SHOOT, { volume: 0.4 });
    this.aimGuide.clear();
    this.loadedBubble.setVisible(false);
    this.phase = 'shooting';

    this.projectile = new Bubble(this, originX, originY, this.currentColor);
    this.projectile.setDepth(GAME.DEPTH.BUBBLE);

    this.velocity.set(
      direction.x * GAME.SHOOTER.SPEED,
      direction.y * GAME.SHOOTER.SPEED,
    );
  }

  private attachProjectile(hit: Bubble | null) {
    const projectile = this.projectile;

    if (!projectile) {
      return;
    }

    this.projectile = undefined;

    const cell = this.board.findSnapCell(projectile.x, projectile.y, hit);

    if (!cell) {
      projectile.destroy();
      this.finish('lose');
      return;
    }

    this.board.placeBubble(projectile, cell.row, cell.col);
    this.sound.play(KEY.AUDIO.LAND, { volume: 0.3 });
    this.resolveShot(projectile);
  }

  private resolveShot(placed: Bubble) {
    const cluster = this.board.getCluster(placed);

    if (cluster.length >= 3) {
      this.board.detach(cluster);
      this.popBubbles(cluster);
      this.addScore(cluster.length * GAME.SCORE.POP);

      const floating = this.board.getFloatingBubbles();

      if (floating.length > 0) {
        this.board.detach(floating);
        this.dropBubbles(floating);
        this.addScore(floating.length * GAME.SCORE.DROP);
      }
    }

    if (this.board.isEmpty()) {
      this.finish('win');
      return;
    }

    if (this.board.getLowestBottom() > GAME.BOARD.DANGER_LINE_Y) {
      this.finish('lose');
      return;
    }

    this.shotsSinceDrop += 1;

    if (this.shotsSinceDrop >= this.shotInterval) {
      this.shotsSinceDrop = 0;
      this.dropRow();
      return;
    }

    this.loadNextBubble();
  }

  private dropRow() {
    this.sound.play(KEY.AUDIO.POP, { volume: 0.4 });

    this.phase = 'dropping';
    this.aimGuide.clear();

    const added = this.board.addRow();

    for (const bubble of added) {
      bubble.y -= GAME.BOARD.ROW_HEIGHT;
    }

    this.updateDropLabel();

    this.tweens.add({
      targets: this.board.getBubbles(),
      y: `+=${String(GAME.BOARD.ROW_HEIGHT)}`,
      duration: GAME.ROW_DROP.DURATION,
      ease: 'Cubic.easeInOut',
      onComplete: () => {
        if (this.board.getLowestBottom() > GAME.BOARD.DANGER_LINE_Y) {
          this.finish('lose');
          return;
        }

        this.loadNextBubble();
      },
    });
  }

  private updateDropLabel() {
    if (this.phase === 'dropping') {
      this.dropLabel.setText('New row incoming');
      return;
    }

    const remaining = this.shotInterval - this.shotsSinceDrop;

    this.dropLabel.setText(
      `New row in ${String(remaining)} ${remaining === 1 ? 'shot' : 'shots'}`,
    );
  }

  private popBubbles(bubbles: Bubble[]) {
    for (const bubble of bubbles) {
      const ring = this.add
        .circle(bubble.x, bubble.y, GAME.BOARD.BUBBLE_RADIUS, 0xffffff, 0)
        .setStrokeStyle(2, 0xffffff, 0.55)
        .setDepth(GAME.DEPTH.BUBBLE);

      this.tweens.add({
        targets: ring,
        scale: 1.8,
        alpha: 0,
        duration: 220,
        ease: 'Quad.easeOut',
        onComplete: () => {
          ring.destroy();
        },
      });

      const scale = bubble.scaleX * 1.5;

      this.tweens.add({
        targets: bubble,
        scaleX: scale,
        scaleY: scale,
        alpha: 0,
        duration: 170,
        ease: 'Quad.easeOut',
        onComplete: () => {
          bubble.destroy();
        },
      });
    }
  }

  private dropBubbles(bubbles: Bubble[]) {
    this.sound.play(KEY.AUDIO.DROP, { volume: 0.4 });

    for (const bubble of bubbles) {
      this.tweens.add({
        targets: bubble,
        x: bubble.x + Phaser.Math.Between(-80, 80),
        y: GAME.VIEWPORT.HEIGHT + GAME.BOARD.BUBBLE_DIAMETER * 2,
        angle: Phaser.Math.Between(-240, 240),
        alpha: 0.25,
        duration: Phaser.Math.Between(650, 950),
        ease: 'Quad.easeIn',
        onComplete: () => {
          bubble.destroy();
        },
      });
    }
  }

  private loadNextBubble() {
    this.phase = 'ready';
    this.currentColor = this.nextColor;
    this.nextColor = this.pickColor();

    this.loadedBubble
      .setTexture(KEY.TEXTURE.BUBBLE[this.currentColor])
      .setVisible(true);
    this.nextBubble.setTexture(KEY.TEXTURE.BUBBLE[this.nextColor]);

    this.placeLoadedBubble();
    this.drawAimGuide();
    this.updateDropLabel();
  }

  private pickColor(): BubbleColor {
    const colors = this.board.getColors();

    if (colors.length === 0) {
      const index = Phaser.Math.Between(0, this.palette.length - 1);

      return this.palette[index];
    }

    return colors[Phaser.Math.Between(0, colors.length - 1)];
  }

  private addScore(points: number) {
    this.setScore((previous) => previous + points);
  }

  private drawAimGuide() {
    this.aimGuide.clear();

    if (this.phase !== 'ready') {
      return;
    }

    const direction = this.getAimDirection();
    const radius = GAME.BOARD.BUBBLE_RADIUS;
    const start = GAME.SHOOTER.LOADED_OFFSET + radius + GAME.AIM.STEP;
    let x = GAME.SHOOTER.X + direction.x * start;
    let y = GAME.SHOOTER.Y + direction.y * start;
    let velocityX = direction.x;
    const velocityY = direction.y;
    let hit: Bubble | null = null;
    let hitCeiling = false;
    const dots: Phaser.Math.Vector2[] = [];

    for (let step = 0; step < GAME.AIM.MAX_STEPS; step++) {
      x += velocityX * GAME.AIM.STEP;
      y += velocityY * GAME.AIM.STEP;

      if (x < radius) {
        x = radius;
        velocityX = Math.abs(velocityX);
      } else if (x > GAME.VIEWPORT.WIDTH - radius) {
        x = GAME.VIEWPORT.WIDTH - radius;
        velocityX = -Math.abs(velocityX);
      }

      if (y <= GAME.BOARD.TOP + radius) {
        hitCeiling = true;
        break;
      }

      hit = this.board.getNearestBubble(x, y, GAME.BOARD.BUBBLE_DIAMETER - 3);

      if (hit) {
        break;
      }

      if (step % GAME.AIM.DOT_INTERVAL === 0) {
        dots.push(new Phaser.Math.Vector2(x, y));
      }
    }

    const dotCount = dots.length;
    dots.forEach((dot, index) => {
      const alpha = Phaser.Math.Linear(
        0.5,
        0.12,
        dotCount > 0 ? index / dotCount : 1,
      );

      this.aimGuide.fillStyle(0xffffff, alpha);
      this.aimGuide.fillCircle(dot.x, dot.y, GAME.AIM.DOT_RADIUS);
    });

    if (!hit && !hitCeiling) {
      return;
    }

    const cell = this.board.findSnapCell(x, y, hit);

    if (!cell) {
      return;
    }

    const position = this.board.cellToPosition(cell.row, cell.col);

    this.aimGuide.fillStyle(GAME.BUBBLE_COLOR_VALUES[this.currentColor], 0.18);
    this.aimGuide.fillCircle(position.x, position.y, radius - 1);

    this.aimGuide.lineStyle(2, 0xffffff, 0.45);
    this.aimGuide.strokeCircle(position.x, position.y, radius - 1);
  }

  private finish(result: Result) {
    if (this.phase === 'over') {
      return;
    }

    this.phase = 'over';
    this.aimGuide.clear();
    this.loadedBubble.setVisible(false);

    this.sound.play(result === 'win' ? KEY.AUDIO.WIN : KEY.AUDIO.LOSE, {
      volume: result === 'win' ? 0.6 : 0.7,
    });

    this.time.delayedCall(300, () => {
      this.showResult(result);
    });
  }

  private showResult(result: Result) {
    const { WIDTH, HEIGHT } = GAME.VIEWPORT;
    const centerX = WIDTH / 2;
    const centerY = HEIGHT / 2;

    this.add
      .rectangle(centerX, centerY, WIDTH, HEIGHT, THEME.OVERLAY.BACKDROP, 0.8)
      .setDepth(GAME.DEPTH.OVERLAY);

    this.add
      .text(
        centerX,
        centerY - 90,
        result === 'win' ? 'You Win!' : 'Game Over',
        {
          fontFamily: GAME.FONT_FAMILY,
          fontSize: 56,
          fontStyle: 'bold',
          color: THEME.TEXT.PRIMARY,
          resolution: GAME.RENDER_SCALE,
        },
      )
      .setOrigin(0.5)
      .setDepth(GAME.DEPTH.OVERLAY_TEXT);

    this.add
      .text(
        centerX,
        centerY - 24,
        result === 'win' ? 'Board cleared!' : 'The bubbles crossed the line.',
        {
          fontFamily: GAME.FONT_FAMILY,
          fontSize: 20,
          color: THEME.TEXT.SECONDARY,
          resolution: GAME.RENDER_SCALE,
        },
      )
      .setOrigin(0.5)
      .setDepth(GAME.DEPTH.OVERLAY_TEXT);

    this.createResultButton(centerX, centerY + 60, 'Play Again', () => {
      this.scene.restart();
    });

    this.createResultButton(
      centerX,
      centerY + 132,
      'Menu',
      () => {
        this.scene.start(KEY.SCENE.MENU);
      },
      true,
    );
  }

  private createResultButton(
    centerX: number,
    y: number,
    label: string,
    onClick: () => void,
    secondary = false,
  ) {
    const fill = secondary ? THEME.OVERLAY.SECONDARY : THEME.OCEAN.CORAL;
    const hoverFill = secondary
      ? THEME.OVERLAY.SECONDARY_HOVER
      : THEME.OCEAN.CORAL_HOVER;

    const button = this.add
      .rectangle(centerX, y, 220, 64, fill)
      .setDepth(GAME.DEPTH.OVERLAY_TEXT)
      .setInteractive({ useHandCursor: true });

    button.setStrokeStyle(
      2,
      secondary ? THEME.OVERLAY.SECONDARY_BORDER : THEME.OCEAN.SAND,
      secondary ? 1 : 0.8,
    );

    button.on('pointerover', () => {
      button.setFillStyle(hoverFill);
      this.sound.play(KEY.AUDIO.HOVER, { volume: 0.6 });
    });

    button.on('pointerout', () => {
      button.setFillStyle(fill);
    });

    button.on('pointerup', () => {
      this.sound.play(KEY.AUDIO.CLICK, { volume: 0.7 });

      this.time.delayedCall(0, onClick);
    });

    this.add
      .text(centerX, y, label, {
        fontFamily: GAME.FONT_FAMILY,
        fontSize: 24,
        fontStyle: 'bold',
        color: THEME.TEXT.ON_ACCENT,
        resolution: GAME.RENDER_SCALE,
      })
      .setOrigin(0.5)
      .setDepth(GAME.DEPTH.OVERLAY_TEXT + 1);
  }
}
