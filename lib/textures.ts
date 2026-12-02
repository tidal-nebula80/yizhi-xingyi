import type * as THREE from "three";
import { bake } from "./sketch";
import { type Room, ROOMS, drawBackCover, drawFrontCover } from "./rooms";

type RoomTextures = { left: THREE.Texture; right: THREE.Texture; floor: THREE.Texture; popups: THREE.Texture[] };
export type BookTextures = { font: string; rooms: RoomTextures[]; front: THREE.Texture; back: THREE.Texture };

const WALL = 1024;
const POP = 512;
const POP_CUTOUT = 1024;

/** Draws every surface of the book. Indexed by logical room (0 = bedroom). */
export function buildTextures(font: string, inscription?: string): BookTextures {
  const rooms = ROOMS.map((room,i)=>roomTextures(room,i,font));
  return {
    font, rooms,
    front: bake(WALL, 7, font, true, s => drawFrontCover(s, inscription)),
    back: bake(WALL, 8, font, true, drawBackCover),
  };
}

export function roomTextures(room:Room,i:number,font:string,small=false): RoomTextures {
  const wall=small?512:WALL;
  return {
    left: bake(wall, 100 + i * 10, font, true, room.left),
    right: bake(wall, 101 + i * 10, font, true, room.right),
    floor: bake(wall, 102 + i * 10, font, true, room.floor),
    popups: room.popups.map((p, j) => bake(small?16:p.halo ? POP_CUTOUT : POP, 200 + i * 10 + j, font, false, p.draw, p.halo ?? 0)),
  };
}
