export type MapId = "courtyard" | "lab";
export type MapObject = {
  name: string;
  type: string;
  x: number;
  y: number;
  properties: { value: string }[];
};
interface Layer {
  name: string;
  data?: number[];
  objects?: MapObject[];
}
interface TiledMap {
  width: number;
  height: number;
  layers: Layer[];
  tilesets: { columns: number; image: string }[];
}
export type Station = {
  name: string;
  type: string;
  x: number;
  y: number;
  action: string;
};
export interface Scene {
  id: MapId;
  width: number;
  height: number;
  ground: HTMLCanvasElement;
  collision: number[];
  events: Station[];
}
declare global {
  interface Window {
    campusAssets?: Record<string, string>;
  }
}
export function asset(path: string) {
  return window.campusAssets?.[path] ?? import.meta.env.BASE_URL + path;
}
export async function picture(path: string) {
  const img = new Image();
  img.src = asset(path);
  await img.decode();
  return img;
}
const cache = new Map<MapId, Scene>();
export async function loadMap(id: MapId): Promise<Scene> {
  const previous = cache.get(id);
  if (previous) return previous;
  const response = await fetch(asset("maps/" + id + ".tmj"));
  if (!response.ok) throw Error("Map unavailable");
  const data: TiledMap = await response.json();
  const atlas = await picture(data.tilesets[0].image.replace("../", ""));
  const ground = document.createElement("canvas");
  ground.width = data.width * 16;
  ground.height = data.height * 16;
  const g = ground.getContext("2d")!;
  const cells = data.layers.find((l) => l.name === "ground")!.data!;
  cells.forEach((tile, i) => {
    const n = tile - 1;
    g.drawImage(
      atlas,
      (n % data.tilesets[0].columns) * 16,
      Math.floor(n / data.tilesets[0].columns) * 16,
      16,
      16,
      (i % data.width) * 16,
      Math.floor(i / data.width) * 16,
      16,
      16,
    );
  });
  const scene = {
    id,
    width: data.width,
    height: data.height,
    ground,
    collision: data.layers.find((l) => l.name === "collision")!.data!,
    events: data.layers
      .find((l) => l.name === "events")!
      .objects!.map((e) => ({
        ...e,
        x: e.x / 16,
        y: e.y / 16,
        action: e.properties[0]?.value ?? "",
      })),
  };
  cache.set(id, scene);
  return scene;
}
