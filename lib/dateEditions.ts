import type { AlbumPhoto } from "./album";
import { newDateEditions } from "./newDateEditions";
import { atlas } from "./atlas";
import { journeys } from "./journeys/catalog";
import { dives } from "./dives/catalog";
export const editions = {
  ...dives,
  ...journeys,
  ...atlas,
  ...newDateEditions,
  hotpot: { name:"两人的火锅店",theme:"第一筷，夹给你",hint:"点盘里的虾滑下锅，再点锅里的虾滑夹进碗。",action:"夹起虾滑",note:"锅边的留言",words:"涮锅 吃火锅 晚饭 鸳鸯锅" },
  market: { name:"周末超市",theme:"购物车里有你爱吃的",hint:"点货架上的零食装车，装满后点小票。",action:"挑一件零食",note:"我们的小票",words:"超市 购物车 零食 采购" },
  park: { name:"公园长椅",theme:"这张长椅，还有一半是你的",hint:"拨一拨椅子上方的树枝，看叶子落在座位上。",action:"轻拨树枝",note:"长椅上的话",words:"公园 休息 秋天 落叶 树荫" },
  track: { name:"校园操场",theme:"再陪我走一圈",hint:"沿红色跑道拖动两双鞋，绕回起点。",action:"一起走一圈",note:"走完这一圈想说的话",words:"学校 体育场 跑步 散步 大学" },
  aquarium: { name:"海洋馆",theme:"站在同一片蓝色里",hint:"轻点玻璃，让鱼群游近，再点它们身后的相片。",action:"轻碰玻璃",note:"海底合照",words:"水族馆 水下隧道 鱼群 海底" },
  station: { name:"火车站相聚",theme:"你到站的那一分钟",hint:"把车票往上推入票夹，等列车到站。",action:"插入车票",note:"站台上的留言",words:"车站 火车 高铁 异地恋 接站 站台" },
  cafe: { name: "街角咖啡馆", theme: "窗边的位置，留给你", hint: "把左边的杯子轻轻推向另一只。", action: "碰一下杯", note: "杯垫上的话", words: "下午茶 碰杯 咖啡" },
  wheel: { name: "两人的摩天轮", theme: "到最高处，再拆开", hint: "拨动轮盘，让粉色座舱升到最高处。", action: "转动摩天轮", note: "座舱里的信", words: "游乐园 游乐场 轮盘" },
  moving: { name: "搬家后的空房间", theme: "从这一天起，一起住", hint: "点开纸箱，拖动拿出来的家具。", action: "拆一个纸箱", note: "搬家第一天", words: "新家 同居 搬家 纸箱" },
  coast: { name: "海边日落", theme: "陪你等到第一颗星", hint: "把太阳慢慢拉向海面。", action: "看落日", note: "海边的明信片", words: "海滩 沙滩 夕阳 海岸" },
  books: { name: "书店窗边", theme: "把想说的话，夹进书里", hint: "把露出红书签的那本书向上抽。", action: "抽出那本书", note: "夹在书里的留言", words: "书屋 阅读 书签 图书" },
} as const;
export type Edition = keyof typeof editions;
export type DatePage = { id: string; kind: Edition; progress: number; note: string; positions: [number,number][]; opened?: number[]; photos?: AlbumPhoto[]; photoId?: string };
export const isEdition = (s: unknown): s is Edition => typeof s === "string" && Object.hasOwn(editions,s);
export const furniturePositions: [number, number][] = [[52,130],[137,129],[99,165]];
export function parseDatePages(value: unknown): DatePage[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) throw Error("约会书页格式不正确。");
  const ids = new Set<string>();
  return value.map((p: DatePage) => {
    if (!p || !isEdition(p.kind) || typeof p.id !== "string" || !p.id || ids.has(p.id) ||
      !Number.isFinite(p.progress) || p.progress < 0 || p.progress > 1 || typeof p.note !== "string" ||
      !Array.isArray(p.positions) || p.positions.length !== 3 || p.positions.some(pair => !Array.isArray(pair) || pair.length !== 2 || pair.some(n => !Number.isFinite(n) || n<0 || n>200)))
      throw Error("约会书页内容不正确。");
    if (p.photos !== undefined && (!Array.isArray(p.photos) || p.photos.length > 12 ||
      p.photos.some(photo=>!photo || typeof photo.id!=="string" || !(photo.blob instanceof Blob)))) throw Error("书页照片格式不正确。");
    ids.add(p.id);
    return { id:p.id, photos:p.photos ?? [], kind:p.kind, progress:p.progress, note:p.note.slice(0,1600), positions:p.positions, ...(Array.isArray(p.opened)?{opened:[...new Set(p.opened.filter(i=>[0,1,2].includes(i)))]}:{}), ...(typeof p.photoId === "string" ? {photoId:p.photoId} : {}) };
  });
}

export function openedBoxes(page:DatePage) {
  return page.opened ?? [0,1,2].slice(0,Math.round(page.progress*3));
}
export function nextEditionState(page:DatePage, box?:number): DatePage {
  if(page.kind==="hotpot")return {...page,progress:page.progress>=1?0:Math.min(1,page.progress+.5)};
  if(page.kind!=="moving" && page.kind!=="market") return {...page,progress:page.progress>=.995?0:1};
  const opened=openedBoxes(page);
  if(opened.length===3)return {...page,progress:0,opened:[]};
  const index=box ?? [0,1,2].find(i=>!opened.includes(i))!;
  const next=Array.from(new Set([...opened,index]));
  return {...page,opened:next,progress:next.length/3};
}
