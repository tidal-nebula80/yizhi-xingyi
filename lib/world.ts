import { parseDatePages, type DatePage } from "./dateEditions";
import type { Memory, RoomId } from "./album";

export type SceneObject = { id: string; kind: "photo" | "letter" | "plant" | "rose" | "lamp"; x: number; y: number; scale: number; memoryId?: string };
export type LifeScene = { id: string; name: string; room: RoomId; date: string; place: string; story: string; wall: string; floor: string; objects: SceneObject[]; referenceMemoryId?: string; updatedAt: number };
export type SlipText = { name?:string; title?:string; subtitle?:string };
export type WorldSettings = { slips?:Record<string,SlipText>; scenes: LifeScene[]; datePages?: DatePage[]; night: boolean; activeSceneId?: string };
export const EMPTY_WORLD: WorldSettings = { scenes: [], night: false };
export const SCENE_COLORS = ["#f3e4df", "#e4e9dd", "#e4e0ef", "#dce8ec", "#f1e4ce", "#e8dfd3"];

export function sceneIncludesMemory(scene: LifeScene, memory: Memory) {
  return memory.sceneId === scene.id || scene.referenceMemoryId === memory.id ||
    scene.objects.some(object => object.memoryId === memory.id);
}

/** Only this data describes a custom scene; source images stay in the album's photo records. */
export function validateWorld(value: unknown): WorldSettings {
  if (!value || typeof value !== "object") throw new Error("场景备份格式不正确。");
  const data = value as Record<string, unknown>;
  if (!Array.isArray(data.scenes) || data.scenes.length > 200 || typeof data.night !== "boolean") throw new Error("场景备份格式不正确。");
  const ids = new Set<string>();
  const text = (value: unknown, max: number) => { if (typeof value !== "string" || value.length > max) throw new Error("场景文字格式不正确。"); return value; };
  const scenes = data.scenes.map(raw => {
    const scene = raw as LifeScene;
    if (!scene || !["bedroom", "bathroom", "kitchen", "balcony", "cinema", "walk"].includes(scene.room) || !/^\d{4}-\d{2}-\d{2}$/.test(scene.date) || !Array.isArray(scene.objects) || scene.objects.length > 30) throw new Error("场景内容格式不正确。");
    const date = new Date(`${scene.date}T00:00:00Z`);
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== scene.date || !scene.name?.trim()) throw new Error("请填写场景名字和有效日期。");
    const id = text(scene.id, 100);
    if (!id || ids.has(id)) throw new Error("场景编号重复。"); ids.add(id);
    if (!/^#[a-f0-9]{6}$/i.test(scene.wall) || !/^#[a-f0-9]{6}$/i.test(scene.floor) || !Number.isFinite(scene.updatedAt)) throw new Error("场景配色或时间不正确。");
    const objectIds = new Set<string>();
    const objects = scene.objects.map(raw => {
      if (!raw || !["photo", "letter", "plant", "rose", "lamp"].includes(raw.kind) || !Number.isFinite(raw.x) || !Number.isFinite(raw.y) || !Number.isFinite(raw.scale) || raw.x < .05 || raw.x > .95 || raw.y < .05 || raw.y > .95 || raw.scale < .5 || raw.scale > 2) throw new Error("场景摆件位置不正确。");
      const id = text(raw.id, 100); if (!id || objectIds.has(id)) throw new Error("摆件编号重复。"); objectIds.add(id);
      return { id, kind: raw.kind, x: raw.x, y: raw.y, scale: raw.scale, ...(raw.memoryId ? { memoryId: text(raw.memoryId, 100) } : {}) };
    });
    return { id, name: text(scene.name, 60), room: scene.room, date: scene.date, place: text(scene.place, 60), story: text(scene.story, 10000), wall: scene.wall, floor: scene.floor, objects, updatedAt: scene.updatedAt, ...(scene.referenceMemoryId ? { referenceMemoryId: text(scene.referenceMemoryId, 100) } : {}) };
  });
  const slips: Record<string,SlipText> = Object.create(null);
  if(data.slips && typeof data.slips==="object"){
    for(const [id,raw] of Object.entries(data.slips)){
      if(!raw || typeof raw!=="object" || !/^[a-zA-Z0-9_-]{1,100}$/.test(id)) continue;
      const fields:SlipText={};
      for(const key of ["name","title","subtitle"] as const){
        const value=(raw as SlipText)[key];
        if(typeof value==="string" && value.trim()) fields[key]=value.trim().slice(0,{name:40,title:80,subtitle:180}[key]);
      }
      if(Object.keys(fields).length) slips[id]=fields;
    }
  }
  return { scenes, slips, datePages:parseDatePages(data.datePages), night: data.night, ...(data.activeSceneId ? { activeSceneId: text(data.activeSceneId, 100) } : {}) };
}
