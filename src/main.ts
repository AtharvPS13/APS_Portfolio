import {
  Walker,
  STEP_TICKS,
  startClock,
  vectors,
  type Direction,
} from "./game/engine";
import { Input } from "./game/input";
import { View } from "./game/view";
import { loadMap, picture, type MapId, type Station } from "./world/maps";
import { Sound } from "./game/sound";
import { Directory } from "./ui/directory";
import { Panels } from "./ui/panels";

type Mode = "Overworld" | "Dialogue" | "Menu" | "Transition";
const el = <T extends HTMLElement>(id: string) =>
  document.getElementById(id) as T;
const mapNames = { courtyard: "Campus courtyard", lab: "Project lab" };

async function start() {
  const canvas = el<HTMLCanvasElement>("world");
  const [initial, actor, guide] = await Promise.all([
    loadMap("courtyard"),
    picture("art/actors.png"),
    picture("art/guide.png"),
  ]);
  const arrival = initial.events.find(
    (e) => e.type === "spawn" && e.name === "arrival",
  );
  if (!arrival) throw Error("Missing courtyard spawn");
  let scene = initial,
    player = new Walker(arrival.x, arrival.y),
    mode: Mode = "Overworld";
  const view = new View(canvas, actor, guide);
  const input = new Input(
    canvas,
    () => mode === "Overworld",
    (key) => {
      if (key === "m" || key === "Escape") openScreen("menu");
      else interact();
    },
  );
  const sound = new Sound(el<HTMLButtonElement>("sound"));
  const panel = new Panels(() => {
    setMode("Overworld");
    refresh();
  });
  const directory = new Directory(panel, () => sound.play("pin"));
  panel.onBack = () => {
    if (mode === "Menu") directory.back();
    else panel.close();
  };
  function setMode(next: Mode) {
    mode = next;
    input.clear();
    document.body.dataset.mode = mode;
  }
  function facing(): Station | undefined {
    const [dx, dy] = vectors[player.facing];
    return scene.events.find(
      (e) =>
        e.type !== "spawn" && e.x === player.x + dx && e.y === player.y + dy,
    );
  }
  function refresh() {
    const target = facing();
    canvas.dataset.tile = player.x + "," + player.y;
    canvas.dataset.facing = player.facing;
    canvas.dataset.map = scene.id;
    el("location").textContent = mapNames[scene.id];
    canvas.setAttribute(
      "aria-label",
      mapNames[scene.id] +
        ". Use arrows or WASD to walk, E to interact, M for menu.",
    );
    el("nearby").textContent = target?.name ?? mapNames[scene.id];
    el("hint").textContent =
      target?.type === "warp"
        ? "Walk through or press Interact."
        : target?.type === "npc"
          ? "Speak with the campus guide."
          : target
            ? "Inspect this station."
            : "Face a person, instrument, or doorway.";
  }
  function openScreen(id: string) {
    if (mode === "Transition") return;
    sound.play("select");
    setMode("Menu");
    directory.enter(id);
  }
  function say(title: string, lines: string[], after?: () => void) {
    sound.play("select");
    setMode("Dialogue");
    panel.say(title, lines, after);
  }
  function interact() {
    if (mode !== "Overworld" || player.tick !== STEP_TICKS) return;
    const target = facing();
    if (!target) {
      say("Campus guide", [
        "Walk up to a station and face it. The field guide also opens every destination directly.",
      ]);
      return;
    }
    if (target.type === "warp") {
      void warp(target);
      return;
    }
    if (target.type === "npc") {
      say(
        "Lab guide",
        [
          "Welcome! That little green screen on the path is a network analyser. Inspect it to see how Prism tracks latency.",
          "The lab door is north of here. The contest board is east, under the blue roof.",
        ],
        () => openScreen("profile"),
      );
      return;
    }

    openScreen(target.action);
  }
  async function warp(target: Station) {
    if (mode !== "Overworld") return;
    setMode("Transition");
    sound.play("door");
    const [id, spawnId] = target.action.split("/");
    try {
      await fade(true);
      const next = await loadMap(id as MapId);
      const spawn = next.events.find(
        (e) => e.type === "spawn" && e.name === spawnId,
      );
      if (!spawn) throw Error("Missing arrival point");
      scene = next;
      player = new Walker(spawn.x, spawn.y);
      player.facing = id === "lab" ? "up" : "down";
      view.paint(scene, player, 0);
      refresh();
    } catch {
      el("hint").textContent =
        "The doorway could not load. Try again or use Quick View.";
    } finally {
      await fade(false);
      setMode("Overworld");
    }
  }
  async function fade(out: boolean) {
    const screen = canvas.parentElement!;
    screen.classList.toggle("fading", out);
    if (!view.reduced.matches)
      await new Promise((resolve) => setTimeout(resolve, 130));
  }
  document
    .querySelectorAll<HTMLButtonElement>("[data-dir]")
    .forEach((button) => {
      button.addEventListener("pointerdown", (e) => {
        if (mode !== "Overworld") return;
        e.preventDefault();
        canvas.focus({ preventScroll: true });
        button.setPointerCapture(e.pointerId);
        input.press("p" + e.pointerId, button.dataset.dir as Direction);
      });
      const release = (e: PointerEvent) => input.held.delete("p" + e.pointerId);
      button.addEventListener("pointerup", release);
      button.addEventListener("pointercancel", input.clear);
      button.addEventListener("lostpointercapture", release);
      button.addEventListener("click", (e) => {
        if (e.detail === 0 && mode === "Overworld")
          input.queued = button.dataset.dir as Direction;
      });
    });
  document.body.addEventListener("click", (e) => {
    const link = (e.target as HTMLElement).closest<HTMLAnchorElement>(
      "a[data-screen]",
    );
    if (
      e.defaultPrevented ||
      !link ||
      !link.isConnected ||
      panel.dialog.contains(link) ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      e.altKey
    )
      return;
    e.preventDefault();
    openScreen(link.dataset.screen!);
  });
  el("focus-map").addEventListener("click", () => canvas.focus({preventScroll:true}));
  el("inspect").addEventListener("click", interact);
  el("menu").addEventListener("click", () => openScreen("menu"));
  canvas.addEventListener("pointerdown", () =>
    canvas.focus({ preventScroll: true }),
  );
  setMode("Overworld");
  refresh();
  startClock(
    () => {
      if (mode !== "Overworld") return;
      const direction = player.tick === STEP_TICKS ? input.next() : undefined;
      const oldFacing = player.facing;
      const arrived = player.move(
        direction,
        (x, y) =>
          x >= 0 &&
          y >= 0 &&
          x < scene.width &&
          y < scene.height &&
          !scene.collision[y * scene.width + x],
      );
      if (arrived || oldFacing !== player.facing) refresh();
      if (arrived) {
        const gate = scene.events.find(
          (e) => e.type === "warp" && e.x === player.x && e.y === player.y,
        );
        if (gate) void warp(gate);
      }
    },
    (alpha) => view.paint(scene, player, alpha),
    input.clear,
  );
}
start().catch(() => {
  el("hint").textContent =
    "Campus unavailable. Quick View has all projects and contact links.";
});
