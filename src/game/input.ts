import type { Direction } from "./engine";
const keys: Record<string, Direction> = {
  ArrowUp: "up",
  w: "up",
  ArrowDown: "down",
  s: "down",
  ArrowLeft: "left",
  a: "left",
  ArrowRight: "right",
  d: "right",
};
export class Input {
  held = new Map<string, Direction>();
  queued: Direction | undefined;
  press(id: string, dir: Direction) {
    this.held.delete(id);
    this.held.set(id, dir);
    this.queued = dir;
  }
  clear = () => {
    this.held.clear();
    this.queued = undefined;
  };
  next() {
    const dir = this.queued ?? Array.from(this.held.values()).at(-1);
    this.queued = undefined;
    return dir;
  }
  constructor(
    canvas: HTMLCanvasElement,
    enabled: () => boolean,
    action: (key: string) => void,
  ) {
    canvas.addEventListener("keydown", (e) => {
      if (!enabled() || e.altKey || e.metaKey || e.ctrlKey) return;
      const dir = keys[e.key];
      if (dir) {
        e.preventDefault();
        if (!e.repeat) this.press(e.code, dir);
      } else if (["Enter", " ", "e", "m", "Escape"].includes(e.key)) {
        e.preventDefault();
        if (!e.repeat) action(e.key);
      }
    });
    window.addEventListener("keyup", (e) => this.held.delete(e.code));
    canvas.addEventListener("blur", this.clear);
    window.addEventListener("blur", this.clear);
  }
}
