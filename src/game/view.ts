import { Walker, type Direction } from "./engine";
import type { Scene } from "../world/maps";
const rows: Record<Direction, number> = { down: 0, left: 1, right: 2, up: 3 };
const clamp = (n: number, max: number) =>
  Math.min(Math.max(n, 0), Math.max(0, max));
export class View {
  ctx: CanvasRenderingContext2D;
  private lastPaint = "";
  reduced = matchMedia("(prefers-reduced-motion: reduce)");
  constructor(
    public canvas: HTMLCanvasElement,
    private actor: HTMLImageElement,
    private guide: HTMLImageElement,
  ) {
    this.ctx = canvas.getContext("2d")!;
  }
  paint(scene: Scene, player: Walker, alpha: number) {
    const small = this.canvas.clientWidth < 460;
    const width = small ? 292 : 448,
      height = small ? 204 : 256;
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    const g = this.ctx;
    g.imageSmoothingEnabled = false;
    const p = player.position(alpha, this.reduced.matches);
    const px = Math.round(p.x * 16),
      py = Math.round(p.y * 16);
    const ox = clamp(
      Math.round(px + 8 - width * 0.48),
      scene.ground.width - width,
    );
    const oy = clamp(
      Math.round(py + 8 - height * 0.69),
      scene.ground.height - height,
    );
    const left = Math.max(0, Math.floor((width - scene.ground.width) / 2)) - ox;
    const top =
      Math.max(0, Math.floor((height - scene.ground.height) / 2)) - oy;
    const frame =
      player.tick < 8 && !this.reduced.matches
        ? player.steps % 2 === 0
          ? 1
          : 2
        : 0;
    const key = [scene.id, px, py, player.facing, frame, width, height].join(
      "/",
    );
    if (key === this.lastPaint) return;
    this.lastPaint = key;
    g.fillStyle = "#253f3e";
    g.fillRect(0, 0, width, height);
    g.drawImage(scene.ground, left, top);
    for (const npc of scene.events.filter((e) => e.type === "npc"))
      g.drawImage(this.guide, npc.x * 16 + left, npc.y * 16 - 8 + top);
    g.drawImage(
      this.actor,
      frame * 16,
      rows[player.facing] * 24,
      16,
      24,
      px + left,
      py - 8 + top,
      16,
      24,
    );
    // A small overhead marker distinguishes the visitor from campus staff.
    const mx = px + left + 8,
      my = py + top - 13;
    g.fillStyle = "#243c39";
    g.fillRect(mx - 3, my - 1, 7, 3);
    g.fillRect(mx - 1, my + 2, 3, 2);
    g.fillStyle = "#fff5ad";
    g.fillRect(mx - 2, my, 5, 1);
    g.fillRect(mx - 1, my + 1, 3, 1);
    g.fillRect(mx, my + 2, 1, 1);
  }
}
