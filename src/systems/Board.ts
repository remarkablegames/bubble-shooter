import Phaser from 'phaser';

import { GAME } from '../constants';
import { Bubble } from '../gameobjects';
import type { BubbleColor } from '../types';

export interface Cell {
  row: number;
  col: number;
}

const EVEN_ROW_OFFSETS = [
  [-1, 0],
  [-1, -1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
] as const;

const ODD_ROW_OFFSETS = [
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, 0],
  [1, 1],
] as const;

export class Board {
  private readonly scene: Phaser.Scene;
  private readonly colors: readonly BubbleColor[];
  private readonly grid: (Bubble | null)[][];
  private parityOffset = 0;

  constructor(scene: Phaser.Scene, colors: readonly BubbleColor[]) {
    this.scene = scene;
    this.colors = colors;
    this.grid = Array.from({ length: GAME.BOARD.ROWS }, (_, row) =>
      Array<Bubble | null>(this.getRowSize(row)).fill(null),
    );
  }

  populate(rows: number = GAME.BOARD.START_ROWS): Bubble[] {
    const bubbles: Bubble[] = [];

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < this.getRowSize(row); col++) {
        bubbles.push(this.addBubble(row, col, this.randomColor()));
      }
    }

    return bubbles;
  }

  get(row: number, col: number): Bubble | null {
    if (row < 0 || row >= this.grid.length) {
      return null;
    }

    const columns = this.grid[row];

    if (col < 0 || col >= columns.length) {
      return null;
    }

    return columns[col];
  }

  getBubbles(): Bubble[] {
    return this.grid
      .flat()
      .filter((bubble): bubble is Bubble => bubble !== null);
  }

  getColors(): BubbleColor[] {
    const colors = new Set<BubbleColor>();

    for (const bubble of this.getBubbles()) {
      colors.add(bubble.color);
    }

    return [...colors];
  }

  getNeighbors(row: number, col: number): Cell[] {
    const offsets =
      this.getParity(row) === 0 ? EVEN_ROW_OFFSETS : ODD_ROW_OFFSETS;
    const neighbors: Cell[] = [];

    for (const [rowOffset, colOffset] of offsets) {
      const neighborRow = row + rowOffset;
      const neighborCol = col + colOffset;

      if (neighborRow < 0 || neighborRow >= GAME.BOARD.ROWS) {
        continue;
      }

      if (neighborCol < 0 || neighborCol >= this.getRowSize(neighborRow)) {
        continue;
      }

      neighbors.push({ row: neighborRow, col: neighborCol });
    }

    return neighbors;
  }

  cellToPosition(row: number, col: number): { x: number; y: number } {
    return {
      x:
        GAME.BOARD.BUBBLE_RADIUS +
        col * GAME.BOARD.BUBBLE_DIAMETER +
        this.getParity(row) * GAME.BOARD.BUBBLE_RADIUS,
      y:
        GAME.BOARD.TOP + GAME.BOARD.BUBBLE_RADIUS + row * GAME.BOARD.ROW_HEIGHT,
    };
  }

  getNearestBubble(x: number, y: number, maxDistance: number): Bubble | null {
    let nearest: Bubble | null = null;
    let nearestDistance = maxDistance;

    for (const columns of this.grid) {
      for (const bubble of columns) {
        if (!bubble) {
          continue;
        }

        const distance = Phaser.Math.Distance.Between(x, y, bubble.x, bubble.y);

        if (distance <= nearestDistance) {
          nearest = bubble;
          nearestDistance = distance;
        }
      }
    }

    return nearest;
  }

  findSnapCell(x: number, y: number, hitBubble: Bubble | null): Cell | null {
    const candidates = new Map<string, Cell>();

    const addCandidate = (row: number, col: number) => {
      if (row < 0 || row >= GAME.BOARD.ROWS) {
        return;
      }

      if (col < 0 || col >= this.getRowSize(row)) {
        return;
      }

      if (this.get(row, col)) {
        return;
      }

      candidates.set(`${String(row)}:${String(col)}`, { row, col });
    };

    if (hitBubble) {
      for (const cell of this.getNeighbors(hitBubble.row, hitBubble.col)) {
        addCandidate(cell.row, cell.col);
      }
    } else {
      const nearestCol = Math.round(
        (x - GAME.BOARD.BUBBLE_RADIUS) / GAME.BOARD.BUBBLE_DIAMETER,
      );

      for (let col = nearestCol - 2; col <= nearestCol + 2; col++) {
        addCandidate(0, col);
      }
    }

    if (candidates.size === 0) {
      for (let row = 0; row < GAME.BOARD.ROWS; row++) {
        for (let col = 0; col < this.getRowSize(row); col++) {
          if (this.get(row, col)) {
            continue;
          }

          const anchored =
            row === 0 ||
            this.getNeighbors(row, col).some((cell) =>
              this.get(cell.row, cell.col),
            );

          if (anchored) {
            addCandidate(row, col);
          }
        }
      }
    }

    let best: Cell | null = null;
    let bestDistance = Number.POSITIVE_INFINITY;

    for (const cell of candidates.values()) {
      const position = this.cellToPosition(cell.row, cell.col);
      const distance = Phaser.Math.Distance.Between(
        x,
        y,
        position.x,
        position.y,
      );

      if (distance < bestDistance) {
        best = cell;
        bestDistance = distance;
      }
    }

    return best;
  }

  addBubble(row: number, col: number, color: BubbleColor): Bubble {
    const position = this.cellToPosition(row, col);
    const bubble = new Bubble(this.scene, position.x, position.y, color);

    bubble.row = row;
    bubble.col = col;
    this.grid[row][col] = bubble;

    return bubble;
  }

  addRow(): Bubble[] {
    // Active play never reaches the bottom row, since it is below the danger
    // line. The slot is empty and can be dropped to make room for a new row.
    this.grid.pop();
    this.parityOffset ^= 1;

    this.grid.unshift(Array<Bubble | null>(this.getRowSize(0)).fill(null));

    for (let row = 1; row < this.grid.length; row++) {
      for (const bubble of this.grid[row]) {
        if (bubble) {
          bubble.row = row;
        }
      }
    }

    return Array.from({ length: this.getRowSize(0) }, (_, col) =>
      this.addBubble(0, col, this.randomColor()),
    );
  }

  placeBubble(bubble: Bubble, row: number, col: number): void {
    const position = this.cellToPosition(row, col);

    bubble.row = row;
    bubble.col = col;
    bubble.setPosition(position.x, position.y);
    bubble.setDepth(GAME.DEPTH.BOARD);

    this.grid[row][col] = bubble;
  }

  detach(bubbles: Bubble[]): void {
    for (const bubble of bubbles) {
      this.grid[bubble.row][bubble.col] = null;
    }
  }

  getCluster(start: Bubble): Bubble[] {
    const cluster: Bubble[] = [];
    const visited = new Set<Bubble>([start]);
    const queue: Bubble[] = [start];

    while (queue.length > 0) {
      const bubble = queue.pop();

      if (!bubble) {
        continue;
      }

      cluster.push(bubble);

      for (const cell of this.getNeighbors(bubble.row, bubble.col)) {
        const neighbor = this.get(cell.row, cell.col);

        if (neighbor?.color === start.color && !visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push(neighbor);
        }
      }
    }

    return cluster;
  }

  getFloatingBubbles(): Bubble[] {
    const anchored = new Set<Bubble>();
    const queue: Bubble[] = [];

    for (let col = 0; col < this.getRowSize(0); col++) {
      const bubble = this.get(0, col);

      if (bubble) {
        anchored.add(bubble);
        queue.push(bubble);
      }
    }

    while (queue.length > 0) {
      const bubble = queue.pop();

      if (!bubble) {
        continue;
      }

      for (const cell of this.getNeighbors(bubble.row, bubble.col)) {
        const neighbor = this.get(cell.row, cell.col);

        if (neighbor && !anchored.has(neighbor)) {
          anchored.add(neighbor);
          queue.push(neighbor);
        }
      }
    }

    return this.getBubbles().filter((bubble) => !anchored.has(bubble));
  }

  getLowestBottom(): number {
    let lowest = 0;

    for (const bubble of this.getBubbles()) {
      lowest = Math.max(lowest, bubble.y + GAME.BOARD.BUBBLE_RADIUS);
    }

    return lowest;
  }

  isEmpty(): boolean {
    return this.getBubbles().length === 0;
  }

  private getParity(row: number): number {
    return (row + this.parityOffset) % 2;
  }

  private getRowSize(row: number): number {
    return GAME.BOARD.COLUMNS - this.getParity(row);
  }

  private randomColor(): BubbleColor {
    const index = Phaser.Math.Between(0, this.colors.length - 1);

    return this.colors[index];
  }
}
