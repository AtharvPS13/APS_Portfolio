import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { data, sections } from "../scripts/content.mjs";
const ids = ["courtyard", "lab"];
const maps = Object.fromEntries(
  ids.map((id) => [
    id,
    JSON.parse(readFileSync("public/maps/" + id + ".tmj", "utf8")),
  ]),
);
const events = (map) =>
  map.layers.find((layer) => layer.type === "objectgroup").objects;
const cell = (event, width) => (event.y / 16) * width + event.x / 16;
const actions = new Set([
  ...sections.map(([id]) => id),
  ...data.projects.map((p) => p.id),
  "guide",
]);
for (const [id, map] of Object.entries(maps)) {
  test(id + " has reachable exhibits and safe return warps", () => {
    const solid = map.layers.find((layer) => layer.name === "collision").data;
    const objects = events(map),
      spawn = objects.find((e) => e.type === "spawn");
    const origin = cell(spawn, map.width),
      reachable = new Set([origin]),
      queue = [origin];
    while (queue.length) {
      const current = queue.pop(),
        x = current % map.width,
        y = Math.floor(current / map.width);
      for (const [dx, dy] of [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ]) {
        const nx = x + dx,
          ny = y + dy,
          at = ny * map.width + nx;
        if (
          nx < 0 ||
          nx >= map.width ||
          ny < 0 ||
          ny >= map.height ||
          solid[at] ||
          reachable.has(at)
        )
          continue;
        reachable.add(at);
        queue.push(at);
      }
    }
    for (const obj of objects) {
      const at = cell(obj, map.width);
      if (obj.type === "warp" || obj.type === "spawn")
        assert(reachable.has(at), obj.name);
      if (obj.type === "warp") {
        const [dest, arrival] = obj.properties[0].value.split("/");
        const landing = events(maps[dest]).find(
          (e) => e.type === "spawn" && e.name === arrival,
        );
        assert(landing, arrival);
        assert(
          !events(maps[dest]).some(
            (e) => e.type === "warp" && e.x === landing.x && e.y === landing.y,
          ),
        );
      }
      if (obj.type === "station" || obj.type === "npc") {
        assert(actions.has(obj.properties[0].value));
        assert(solid[at], obj.name);
        assert(
          [1, -1, map.width, -map.width].some((d) => reachable.has(at + d)),
          obj.name,
        );
      }
    }
  });
}
