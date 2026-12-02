import type { SceneObject } from "./world";

export type ResizeDirection = "nw" | "n" | "ne" | "w" | "e" | "sw" | "s" | "se";
export function resizeSceneObject(start: SceneObject, direction: ResizeDirection, dx: number, dy: number, width: number, height: number): Pick<SceneObject, "x" | "y" | "scale"> {
  const sx = direction.includes("w") ? -1 : direction.includes("e") ? 1 : 0;
  const sy = direction.includes("n") ? -1 : direction.includes("s") ? 1 : 0;
  const axes = Number(Boolean(sx)) + Number(Boolean(sy));
  const ratio = 1 + ((sx ? dx / width * sx : 0) + (sy ? dy / height * sy : 0)) / axes;
  const scale = Math.max(.5, Math.min(2, start.scale * ratio));
  const size = scale / start.scale;
  return { x: Math.max(.05, Math.min(.95, start.x + sx * width * (size - 1) / 2)), y: Math.max(.05, Math.min(.95, start.y + sy * height * (size - 1) / 2)), scale };
}

const SQUARE = [[-5,0],[-5,-5],[-2.5,-5],[2.5,-5],[5,-5],[5,0],[5,5],[2.5,5],[-2.5,5],[-5,5]];
const ARROW = [[-11,0],[-4,-7],[-4,-3],[4,-3],[4,-7],[11,0],[4,7],[4,3],[-4,3],[-4,7]];
/** The ten-point square/arrow correspondence comes from the supplied resize source. */
export function resizeHandlePath(progress: number) { return SQUARE.map((point, i) => `${i ? "L" : "M"}${point[0] + (ARROW[i][0] - point[0]) * progress},${point[1] + (ARROW[i][1] - point[1]) * progress}`).join(" ") + "Z"; }
