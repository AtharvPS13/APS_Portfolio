export const TILE = 16;
export const STEP_TICKS = 8;
export const vectors = {
  up: [0, -1],
  right: [1, 0],
  down: [0, 1],
  left: [-1, 0],
} as const;
export type Direction = keyof typeof vectors;

export class Walker {
  targetX: number;
  targetY: number;
  fromX: number;
  fromY: number;
  tick = STEP_TICKS;
  facing: Direction = "right";
  steps = 0;
  constructor(
    public x: number,
    public y: number,
  ) {
    this.targetX = this.fromX = x;
    this.targetY = this.fromY = y;
  }
  move(
    dir: Direction | undefined,
    passable: (x: number, y: number) => boolean,
  ) {
    if (this.tick === STEP_TICKS && dir) {
      this.facing = dir;
      const [dx, dy] = vectors[dir];
      const nx = this.x + dx,
        ny = this.y + dy;
      if (!passable(nx, ny)) return false;
      this.fromX = this.x;
      this.fromY = this.y;
      this.targetX = nx;
      this.targetY = ny;
      this.tick = 0;
      this.steps++;
    }
    if (this.tick >= STEP_TICKS) return false;
    if (++this.tick === STEP_TICKS) {
      this.x = this.targetX;
      this.y = this.targetY;
      return true;
    }
    return false;
  }
  position(alpha: number, reduced: boolean) {
    const t = reduced
      ? Number(this.tick === STEP_TICKS)
      : Math.min(1, (this.tick + alpha) / STEP_TICKS);
    return {
      x: this.fromX + (this.targetX - this.fromX) * t,
      y: this.fromY + (this.targetY - this.fromY) * t,
    };
  }
}

export function startClock(
  update: () => void,
  paint: (alpha: number) => void,
  clear: () => void,
) {
  const interval = 1000 / 60;
  let last = 0,
    bank = 0,
    frame = 0;
  function render(now: number) {
    bank = Math.min(interval * 5, bank + (last ? now - last : 0));
    last = now;
    while (bank >= interval) {
      update();
      bank -= interval;
    }
    paint(bank / interval);
    frame = requestAnimationFrame(render);
  }
  document.addEventListener("visibilitychange", () => {
    cancelAnimationFrame(frame);
    clear();
    last = bank = 0;
    if (!document.hidden) frame = requestAnimationFrame(render);
  });
  frame = requestAnimationFrame(render);
}
