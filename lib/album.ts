import type { DatePage } from "./dateEditions";
import { houseStorageKey } from "./house-storage";
import { EMPTY_WORLD, validateWorld, type WorldSettings, type SlipText } from "./world";

export const ALBUM_ROOMS = [
  { id: "bedroom", name: "心动卧室", theme: "把普通的一天，也收藏起来", spot: "照片墙" },
  { id: "bathroom", name: "镜前小事", theme: "喜欢你，也喜欢和你在一起的自己", spot: "镜子上的回忆" },
  { id: "kitchen", name: "两人食光", theme: "一起吃饭，就是好好生活", spot: "冰箱上的合照" },
  { id: "balcony", name: "晚风阳台", theme: "一起去过的地方，和还没说完的话", spot: "我们的旅行相册" },
  { id: "cinema", name: "两人电影院", theme: "散场以后，再坐一会儿", spot: "我们的电影票根" },
  { id: "walk", name: "街角散步", theme: "绕远一点，再陪你走一段", spot: "我们的散步手记" },
] as const;

export type RoomId = (typeof ALBUM_ROOMS)[number]["id"];
export type PhotoNote = { slot: 0 | 1; name: string; text: string; reply: boolean };
export type AlbumPhoto = { id: string; blob: Blob; notes?: PhotoNote[] };
export function flowerIsOpen(photo: AlbumPhoto) {
  return Boolean(photo.notes?.some(note => note.reply) || photo.notes?.length === 2);
}

export type Memory = {
  id: string;
  room: RoomId;
  title: string;
  date: string;
  place: string;
  author: string;
  story: string;
  photos: AlbumPhoto[];
  createdAt: number;
  updatedAt: number;
  deletedAt?: number;
  kind?: "photo" | "letter";
  sceneId?: string;
  recipient?: string;
  roseSeal?: boolean;
  photoSize?: "original" | "square" | "portrait";
};
export function hasRoseSeal(memory: Memory) {
  return memory.kind === "letter" && memory.roseSeal !== false;
}

export type AlbumProfile = { title: string; names: [string, string]; anniversary: string };
export const DEFAULT_PROFILE: AlbumProfile = { title: "我们的折纸小屋", names: ["我", "你"], anniversary: "" };
const DB_NAME = "unfold.couple-album.v1";
const MAX_BACKUP_BYTES = 200 * 1024 * 1024;
export const MAX_PHOTOS = 12;
export const today = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};
export function newId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  // LAN previews over HTTP still support getRandomValues.
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, value => value.toString(16).padStart(2, "0")).join("");
  return [hex.slice(0,8), hex.slice(8,12), hex.slice(12,16), hex.slice(16,20), hex.slice(20)].join("-");
}

export function isDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function daysTogether(date: string, currentDay = today()) {
  if (!isDate(date)) return null;
  const start = Date.parse(`${date}T00:00:00Z`);
  const end = Date.parse(`${currentDay}T00:00:00Z`);
  return Math.max(0, Math.floor((end - start) / 86400000) + 1);
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) return reject(new Error("当前浏览器无法保存相册，请使用普通浏览模式。"));
    const request = indexedDB.open(houseStorageKey(DB_NAME), 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore("memories", { keyPath: "id" });
      request.result.createObjectStore("settings");
    };
    request.onerror = () => reject(new Error("无法打开本地相册，请检查浏览器存储权限。"));
    request.onblocked = () => reject(new Error("请关闭其它打开小屋的标签页后重试。"));
    request.onsuccess = () => resolve(request.result);
  });
}

const requestResult = <T>(request: IDBRequest<T>): Promise<T> => new Promise((resolve, reject) => {
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

async function transaction<T>(stores: string[], mode: IDBTransactionMode, action: (tx: IDBTransaction) => Promise<T>, track = true): Promise<T> {
  const db = await openDatabase();
  try {
    const sharedWrite = track && mode === "readwrite" && !!document.querySelector("[data-pair-room]");
    const tx = db.transaction(sharedWrite ? [...new Set([...stores, "settings"])] : stores, mode);
    if (sharedWrite) {
      const settings = tx.objectStore("settings");
      const get = settings.get("pairEdits");
      get.onsuccess = () => settings.put((get.result || 0) + 1, "pairEdits");
    }
    const finished = new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("相册保存失败，请重试。"));
      tx.onabort = () => reject(tx.error ?? new Error("相册保存中断，请重试。"));
    });
    // Attach both handlers before awaiting so a failed request cannot leave an unhandled rejection.
    const [result] = await Promise.all([action(tx), finished]);
    if (sharedWrite) window.dispatchEvent(new Event("pair-edit"));
    return result;
  } finally {
    db.close();
  }
}

export async function loadAlbum(): Promise<{ memories: Memory[]; profile: AlbumProfile }> {
  return transaction(["memories", "settings"], "readonly", async tx => {
    const [memories, profile] = await Promise.all([
      requestResult<Memory[]>(tx.objectStore("memories").getAll()),
      requestResult<AlbumProfile | undefined>(tx.objectStore("settings").get("profile")),
    ]);
    return { memories: memories.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt), profile: profile ?? DEFAULT_PROFILE };
  });
}

export async function saveMemory(memory: Memory) {
  await transaction(["memories", "settings"], "readwrite", async tx => {
    const world = await requestResult<WorldSettings | undefined>(tx.objectStore("settings").get("world"));
    const writes: Promise<unknown>[] = [];
    const scene = world?.scenes.find(s => s.id === memory.sceneId);
    if (world && scene && !memory.deletedAt && scene.objects.length < 30 && !scene.objects.some(o => o.memoryId === memory.id)) {
      const next = { ...scene, updatedAt: Date.now(), objects: [...scene.objects, { id: newId(), kind: memory.kind === "letter" ? "letter" as const : "photo" as const, memoryId: memory.id, x: .36 + scene.objects.length % 3 * .13, y: .48 + Math.floor(scene.objects.length / 3) % 3 * .1, scale: 1 }] };
      writes.push(requestResult(tx.objectStore("settings").put({ ...world, scenes: world.scenes.map(s => s.id === scene.id ? next : s) }, "world")));
    }
    const store = tx.objectStore("memories");
    const previous = await requestResult<Memory | undefined>(store.get(memory.id));
    const photos = memory.photos.map(photo => {
      const stored = previous?.photos.find(item => item.id === photo.id);
      return stored ? { ...photo, notes: stored.notes } : photo;
    });
    writes.push(requestResult(store.put({ ...memory, photos })));
    await Promise.all(writes);
  });
}

export async function savePhotoNote(memoryId: string, photoId: string, slot: 0 | 1, text: string, expected: string) {
  const clean = text.trim();
  if (!clean || clean.length > 200) throw new Error("请写下 1 到 200 个字。");
  await transaction(["memories", "settings"], "readwrite", async tx => {
    const store = tx.objectStore("memories");
    const [memory, profile] = await Promise.all([
      requestResult<Memory | undefined>(store.get(memoryId)),
      requestResult<AlbumProfile | undefined>(tx.objectStore("settings").get("profile")),
    ]);
    const photo = memory?.photos.find(item => item.id === photoId);
    if (!memory || memory.deletedAt || !photo) throw new Error("这张照片已经移走了。");
    const notes = photo.notes ?? [];
    const old = notes.find(note => note.slot === slot);
    if ((old?.text ?? "") !== expected) throw new Error("这句留言刚刚更新过了，请重新打开照片再写。");
    const names = (profile ?? DEFAULT_PROFILE).names;
    const other = slot === 0 ? 1 : 0;
    photo.notes = [...notes.filter(note => note.slot !== slot), {
      slot, text: clean, name: names[slot], reply: old?.reply ?? (names[other] === memory.author && names[slot] !== memory.author),
    }].sort((a,b) => a.slot - b.slot);
    memory.updatedAt = Date.now();
    await requestResult(store.put(memory));
  });
}

export async function saveProfile(profile: AlbumProfile) {
  await transaction(["settings"], "readwrite", tx => requestResult(tx.objectStore("settings").put(profile, "profile")));
}

export async function loadWorld(): Promise<WorldSettings> {
  return transaction(["settings"], "readonly", async tx => await requestResult<WorldSettings | undefined>(tx.objectStore("settings").get("world")) ?? EMPTY_WORLD);
}
export async function storeSlip(id:string, text:SlipText){
  return transaction(["settings"],"readwrite",async tx=>{
    const settings=tx.objectStore("settings");
    const prior=await requestResult<WorldSettings | undefined>(settings.get("world")) ?? EMPTY_WORLD;
    const next=validateWorld({...prior,slips:{...prior.slips,[id]:text}});
    await requestResult(settings.put(next,"world"));return next;
  });
}

export async function storeDatePage(page:DatePage, edit:"gesture"|"memory"="gesture") {
  return transaction(["settings"], "readwrite", async tx => {
    const settings=tx.objectStore("settings");
    const prior=await requestResult<WorldSettings | undefined>(settings.get("world")) ?? EMPTY_WORLD;
    const pages=prior.datePages ?? [];
    const index=pages.findIndex(p=>p.id===page.id);
    const updated=pages.slice();
    if(index<0) updated.push(page);
    else if(edit==="memory") updated[index]={...pages[index],note:page.note,photoId:page.photoId,photos:page.photos};
    else updated[index]={...pages[index],progress:page.progress,positions:page.positions,opened:page.opened};
    const next=validateWorld({...prior,datePages:updated});
    await requestResult(settings.put(next,"world"));
    return next;
  });
}
export async function saveWorld(world: WorldSettings) {
  const valid = validateWorld(world);
  await transaction(["settings"], "readwrite", tx => requestResult(tx.objectStore("settings").put(valid, "world")));
}

export async function preparePhotos(files: File[]): Promise<AlbumPhoto[]> {
  const result: AlbumPhoto[] = [];
  for (const file of files) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error(`「${file.name}」暂不支持，请选择 JPG、PNG 或 WebP 照片。`);
    if (file.size > 30 * 1024 * 1024) throw new Error(`「${file.name}」超过 30MB，请先缩小照片。`);
    let bitmap: ImageBitmap;
    try { bitmap = await createImageBitmap(file); }
    catch { throw new Error(`无法读取「${file.name}」，请选择一张完整的照片。`); }
    try {
      const scale = Math.min(1, 2048 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("当前浏览器无法处理照片。");
      context.fillStyle = "#fffdf5";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error("照片处理失败，请重试。")), "image/jpeg", 0.88));
      result.push({ id: newId(), blob });
    } finally { bitmap.close(); }
  }
  return result;
}

function dataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("读取照片失败，请重新导出。"));
    reader.readAsDataURL(blob);
  });
}

async function portableWorld(world:WorldSettings, otherBytes:number){
  const datePages=[];
  let total=otherBytes;
  for(const page of world.datePages ?? []){
    const photos=[];
    for(const photo of page.photos ?? []){
      total+=photo.blob.size;
      if(total>140*1024*1024)throw Error("照片超过单文件备份容量。");
      photos.push({id:photo.id,data:await dataUrl(photo.blob)});
    }
    datePages.push({...page,photos});
  }
  return {...world,datePages};
}

export async function serializeAlbum(memories:Memory[], profile:AlbumProfile, world:WorldSettings) {
  const entries = [];
  let totalBytes = 0;
  for (const memory of memories) {
    const photos = [];
    for (const photo of memory.photos) {
      totalBytes += photo.blob.size;
      if (totalBytes > 140 * 1024 * 1024) throw new Error("相册已超过此版本的单文件备份容量（约 140MB 照片）。请先分批保存照片，勿清理浏览器数据。" );
      photos.push({ id: photo.id, notes: photo.notes, data: await dataUrl(photo.blob) });
    }
    entries.push({ ...memory, photos });
  }
  return {format:"unfold-couple-album",version:1,profile,world:await portableWorld(world,totalBytes),memories:entries};
}
export async function exportAlbum() {
  const {memories,profile}=await loadAlbum();
  const data=await serializeAlbum(memories,profile,await loadWorld());
  const blob=new Blob([JSON.stringify({...data,exportedAt:new Date().toISOString()})],{type:"application/json"});
  if (blob.size > MAX_BACKUP_BYTES) throw new Error("这份备份超过 200MB 的导入容量。请在「把回忆带给对方」中按场景分开导出，勿清理浏览器数据。");
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `我们的折纸小屋-${today()}.json`;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

/** A portable local copy of the explicitly selected, kept memories. */
export async function createShareFile(memories: Memory[], profile: AlbumProfile, world: WorldSettings, selection: { kind: "all" } | { kind: "scene" | "memory"; id: string }): Promise<File> {
  const kept = memories.filter(memory => !memory.deletedAt);
  const selectedScene = selection.kind === "scene" ? world.scenes.find(scene => scene.id === selection.id) : undefined;
  const linked = new Set(selectedScene ? [selectedScene.referenceMemoryId, ...selectedScene.objects.map(object => object.memoryId)] : []);
  const records = kept.filter(memory => selection.kind === "all" || selection.kind === "memory" && memory.id === selection.id || selection.kind === "scene" && (memory.sceneId === selection.id || linked.has(memory.id)));
  if (!records.length && !selectedScene && !(selection.kind === "all" && (world.scenes.length || world.datePages?.length))) throw new Error("先收藏一张照片、写一封信，或搭一个场景，再把它带给对方吧。");
  const ids = new Set(records.map(memory => memory.id));
  const scenes = world.scenes.filter(scene => selection.kind === "all" || selection.kind === "scene" && scene.id === selection.id || selection.kind === "memory" && records.some(memory => memory.sceneId === scene.id));
  const sceneIds = new Set(scenes.map(scene => scene.id));
  const sharedWorld = validateWorld({ slips:selection.kind==="all"?world.slips:undefined,datePages:selection.kind === "all"?world.datePages:[], scenes: scenes.map(scene => ({ ...scene, objects: scene.objects.filter(object => !object.memoryId || ids.has(object.memoryId)), referenceMemoryId: scene.referenceMemoryId && ids.has(scene.referenceMemoryId) ? scene.referenceMemoryId : undefined })), night: world.night });
  let bytes = 0;
  const entries = [];
  for (const memory of records) {
    const photos = [];
    for (const photo of memory.photos) { bytes += photo.blob.size; if (bytes > 140 * 1024 * 1024) throw new Error("这份回忆超过单文件容量，请选择一个场景或一段回忆分开导出。"); photos.push({ id: photo.id, notes: photo.notes, data: await dataUrl(photo.blob) }); }
    entries.push({ ...memory, sceneId: memory.sceneId && sceneIds.has(memory.sceneId) ? memory.sceneId : undefined, photos });
  }
  const name = selection.kind === "scene" ? selectedScene?.name : selection.kind === "memory" ? records[0]?.title : profile.title;
  const safeName = (name || "我们的回忆").replace(/[<>:"/\\|?*\x00-\x1f]/g, "-").slice(0, 60);
  const file = new File([JSON.stringify({ format: "unfold-couple-album", version: 1, exportedAt: new Date().toISOString(), profile, world: await portableWorld(sharedWorld,bytes), memories: entries })], `给你的回忆-${safeName}-${today()}.json`, { type: "application/json" });
  if (file.size > MAX_BACKUP_BYTES) throw new Error("这份回忆超过 200MB 的导入容量，请选择一个场景或一段回忆分开导出。");
  return file;
}

export function downloadFile(file: File) {
  const url = URL.createObjectURL(file), anchor = document.createElement("a");
  anchor.href = url; anchor.download = file.name; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function record(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw new Error("备份文件格式不正确。");
  return value as Record<string, unknown>;
}
function string(value: unknown, max: number): string {
  if (typeof value !== "string" || value.length > max) throw new Error("备份中的文字格式不正确。");
  return value;
}
function timestamp(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 8640000000000000) throw new Error("备份中的时间格式不正确。");
  return value;
}

function decodePhoto(photo:Record<string,unknown>,id:string): AlbumPhoto {
      const data = string(photo.data, 12 * 1024 * 1024);
      const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(data);
      if (!match) throw new Error("备份包含不支持的照片格式。");
      const bytes = Uint8Array.from(atob(match[2]), c => c.charCodeAt(0));
      const valid = match[1] === "image/jpeg" ? bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
        : match[1] === "image/png" ? bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71
          : new TextDecoder().decode(bytes.slice(0, 4)) === "RIFF" && new TextDecoder().decode(bytes.slice(8, 12)) === "WEBP";
      if (!valid) throw new Error("备份中的照片数据已损坏。");
      return { id, blob: new Blob([bytes], { type: match[1] }) };
}

// Validate the entire backup before opening a write transaction; a bad file never partly imports.
export function parseBackup(text: string): { profile: AlbumProfile; memories: Memory[]; world: WorldSettings } {
  const data = record(JSON.parse(text));
  if (data.format !== "unfold-couple-album" || data.version !== 1 || !Array.isArray(data.memories) || data.memories.length > 10000) throw new Error("请选择本小屋导出的相册备份文件。");
  const p = record(data.profile);
  if (!Array.isArray(p.names) || p.names.length !== 2) throw new Error("备份中的名字格式不正确。");
  const profile: AlbumProfile = { title: string(p.title, 30), names: [string(p.names[0], 12), string(p.names[1], 12)], anniversary: string(p.anniversary, 10) };
  if (profile.anniversary && !isDate(profile.anniversary)) throw new Error("备份中的纪念日不正确。");
  const ids = new Set<string>();
  const photoIds = new Set<string>();
  const memories = data.memories.map(value => {
    const m = record(value);
    const id = string(m.id, 100);
    if (!id || ids.has(id)) throw new Error("备份中存在重复或空白的回忆编号。");
    ids.add(id);
    const room = ALBUM_ROOMS.find(room => room.id === m.room)?.id;
    const date = string(m.date, 10);
    if (!room || !isDate(date) || !Array.isArray(m.photos) || m.photos.length > MAX_PHOTOS) throw new Error("备份中的房间、日期或照片数量不正确。");
    const photos = m.photos.map(value => {
      const photo = record(value);
      const id = string(photo.id, 100);
      if (!id || photoIds.has(id)) throw new Error("备份中存在重复的照片编号。");
      photoIds.add(id);
      const parsed = decodePhoto(photo,id);
      if (photo.notes !== undefined) {
        if (!Array.isArray(photo.notes) || photo.notes.length > 2) throw new Error("相片背面的留言格式不正确。");
        const slots = new Set<number>();
        parsed.notes = photo.notes.map(raw => {
          const note = record(raw);
          if ((note.slot !== 0 && note.slot !== 1) || slots.has(note.slot) || typeof note.reply !== "boolean") throw new Error("相片落款格式不正确。");
          slots.add(note.slot);
          return { slot: note.slot, name: string(note.name, 12), text: string(note.text, 200), reply: note.reply };
        });
      }
      return parsed;
    });
    const memory: Memory = { id, room, date, title: string(m.title, 60), place: string(m.place, 60), author: string(m.author, 30), story: string(m.story, 10000), photos, createdAt: timestamp(m.createdAt), updatedAt: timestamp(m.updatedAt) };
    if (m.kind !== undefined) { if (m.kind !== "photo" && m.kind !== "letter") throw new Error("回忆类型不正确。"); memory.kind = m.kind; }
    if (m.sceneId !== undefined) memory.sceneId = string(m.sceneId, 100);
    if (memory.kind === "letter" && typeof m.roseSeal === "boolean") memory.roseSeal = m.roseSeal;
    if (m.recipient !== undefined) memory.recipient = string(m.recipient, 30);
    if (m.photoSize !== undefined) { if (!["original", "square", "portrait"].includes(String(m.photoSize))) throw new Error("照片尺寸格式不正确。"); memory.photoSize = m.photoSize as Memory["photoSize"]; }
    if (!memory.title.trim() || (!memory.photos.length && !memory.story.trim())) throw new Error("备份中存在空白回忆。");
    if (m.deletedAt !== undefined) memory.deletedAt = timestamp(m.deletedAt);
    return memory;
  });
  const world = data.world === undefined ? EMPTY_WORLD : record(data.world);
  if(Array.isArray(world.datePages)){
    for(const page of world.datePages){
      if(!Array.isArray(page?.photos))continue;
      if(page.photos.length>MAX_PHOTOS)throw Error("书页照片数量不正确。");
      page.photos=page.photos.map((raw:unknown)=>{
        const photo=record(raw);
        return decodePhoto(photo,string(photo.id,100));
      });
    }
  }
  return { profile, memories, world:validateWorld(world) };
}

export async function importAlbum(file: File): Promise<{ imported: number; skipped: number }> {
  if (file.size > MAX_BACKUP_BYTES) throw new Error("备份文件超过 200MB，暂时无法导入。");
  const backup = parseBackup(await file.text());
  return transaction(["memories", "settings"], "readwrite", async tx => {
    const store = tx.objectStore("memories");
    const [keys, existingProfile, existingWorld] = await Promise.all([
      requestResult(store.getAllKeys()),
      requestResult<AlbumProfile | undefined>(tx.objectStore("settings").get("profile")),
      requestResult<WorldSettings | undefined>(tx.objectStore("settings").get("world")),
    ]);
    const existing = new Set(keys);
    const added = backup.memories.filter(memory => !existing.has(memory.id));
    const prior = existingWorld ?? EMPTY_WORLD;
    const sceneIds = new Set(prior.scenes.map(scene => scene.id));
    const incoming = backup.world.scenes.filter(scene => !sceneIds.has(scene.id));
    if (prior.scenes.length + incoming.length > 200) throw new Error("合并后场景超过 200 个，本次未导入。请先整理场景。");
    const merged = validateWorld({ ...(!existingWorld ? backup.world : prior), slips:{...backup.world.slips,...prior.slips}, datePages:[...(prior.datePages??[]), ...(backup.world.datePages??[]).filter(p=>!prior.datePages?.some(q=>q.id===p.id))], scenes: [...prior.scenes, ...incoming] });
    const writes: Promise<unknown>[] = added.map(memory => requestResult(store.add(memory)));
    if (!existingProfile && keys.length === 0) writes.push(requestResult(tx.objectStore("settings").put(backup.profile, "profile")));
    writes.push(requestResult(tx.objectStore("settings").put(merged, "world")));
    await Promise.all(writes);
    return { imported: added.length, skipped: backup.memories.length - added.length };
  });
}


type PairOffsets = Record<string,[number,number]>;
export type PairBook = Awaited<ReturnType<typeof serializeAlbum>> & {entries:import("./journal").Entry[]; offsets?:PairOffsets};
export type PairBase = {version:number; edits:number; book:PairBook};

export function pairSettings() {
  return transaction(["settings"],"readonly",async tx=>{
    const store=tx.objectStore("settings");
    const [base,edits]=await Promise.all([requestResult<Omit<PairBase,"book">|undefined>(store.get("pairBase")),requestResult<number|undefined>(store.get("pairEdits"))]);
    return {base,edits:edits||0};
  });
}
export async function snapshotForPair(seed=false):Promise<PairBook> {
  const {memories,profile}=await loadAlbum();
  const entries=seed ? JSON.parse(localStorage.getItem(houseStorageKey("unfold.entries.v1"))||"[]") : await pairEntries();
  return {...await serializeAlbum(seed?memories.filter(m=>!m.deletedAt):memories,profile,await loadWorld()),entries, offsets:seed ? JSON.parse(localStorage.getItem(houseStorageKey("unfold.date-paper-positions.v1"))||"{}") : await pairOffsets()};
}
export function pairEntries():Promise<import("./journal").Entry[]> {
  return transaction(["settings"],"readonly",async tx=>(await requestResult(tx.objectStore("settings").get("entries")))||[]);
}
export function editPairEntries(edit:(entries:import("./journal").Entry[])=>import("./journal").Entry[]) {
  return transaction(["settings"],"readwrite",async tx=>{
    const store=tx.objectStore("settings");
    const entries=await requestResult(store.get("entries"))||[];
    await requestResult(store.put(edit(entries),"entries"));
  });
}
export async function acceptPairBook(book:PairBook,version:number,expectedEdits:number,priorVersion:number) {
  const parsed=parseBackup(JSON.stringify(book));
  return transaction(["memories","settings"],"readwrite",async tx=>{
    const store=tx.objectStore("settings"), records=tx.objectStore("memories");
    const [edits,base]=await Promise.all([requestResult(store.get("pairEdits")),requestResult<PairBase|undefined>(store.get("pairBase"))]);
    if((edits||0)!==expectedEdits || (base?.version||0)!==priorVersion)return false;
    await requestResult(records.clear());
    await Promise.all(parsed.memories.map(memory=>requestResult(records.put(memory))));
    await Promise.all([requestResult(store.put(parsed.profile,"profile")),requestResult(store.put(parsed.world,"world")),requestResult(store.put(book.entries,"entries")),requestResult(store.put(book.offsets||{},"offsets")),requestResult(store.put({version,edits:expectedEdits},"pairBase")),requestResult(store.put(book,"pairAncestor"))]);
    return true;
  },false);
}

export function pairAncestor():Promise<PairBook>{return transaction(["settings"],"readonly",tx=>requestResult(tx.objectStore("settings").get("pairAncestor")));}

export function pairOffsets():Promise<PairOffsets>{
  return transaction(["settings"],"readonly",async tx=>(await requestResult(tx.objectStore("settings").get("offsets")))||{});
}
export function editPairOffsets(changes:PairOffsets){
  return transaction(["settings"],"readwrite",async tx=>{
    const settings=tx.objectStore("settings");
    const old=await requestResult(settings.get("offsets"))||{};
    await requestResult(settings.put({...old,...changes},"offsets"));
  });
}
