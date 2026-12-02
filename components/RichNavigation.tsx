"use client";

import { useEffect, useRef, useState } from "react";
import type { Memory } from "@/lib/album";
import { mountGlassTabMenu } from "./leibox/dock/GlassTabMenuEngine.js";
import { mountGenieMenu } from "./leibox/genie/GenieMenuEngine.js";
import { mountKnollMorphMenu, type QuickItem } from "./leibox/quick/KnollMorphMenuEngine.js";

export type HomeAction = "scenes" | "photos" | "letters" | "new-scene" | "new-photo" | "new-letter" | "backup" | "share" | "settings" | "contact";
export function GlassNavigation({ onAction, inactive }: { onAction: (action: HomeAction) => void; inactive: boolean }) {
  const host = useRef<HTMLDivElement>(null), controller = useRef<ReturnType<typeof mountGlassTabMenu> | null>(null);
  const callback = useRef(onAction); callback.current = onAction;
  useEffect(() => { if (!host.current) return; const instance = mountGlassTabMenu(host.current, { onSelect: index => callback.current((["scenes", "photos", "letters"] as const)[index]), onAction: key => callback.current(key as HomeAction) }); controller.current = instance; return () => { instance.destroy(); controller.current = null; }; }, []);
  useEffect(() => { if (inactive) controller.current?.update({ close: true }); }, [inactive]);
  return <nav ref={host} className="glass-home-navigation" aria-label="小屋导航" inert={inactive}/>;
}

export function LiquidSceneMenu({ onAction }: { onAction: (action: "edit" | "photo" | "letter" | "share") => void }) {
  const host = useRef<HTMLDivElement>(null);
  const callback = useRef(onAction); callback.current = onAction;
  useEffect(() => { if (!host.current) return; const instance = mountGenieMenu(host.current, { onAction: key => callback.current(key as "edit" | "photo" | "letter" | "share") }); return () => instance.destroy(); }, []);
  return <div className="liquid-scene-menu" ref={host}/>;
}

const cardDrawing = (key: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="${key === "letters" ? "#d9b7b1" : key === "photos" ? "#aab8b7" : "#c7b8a9"}"/><g fill="none" stroke="#fcf4e8" stroke-width="2">${key === "letters" ? '<path d="M80 125h240v155H80Zm0 0 120 90 120-90M80 280l87-88m153 88-87-88"/><path d="M200 216c-25-22-44 7 0 25 44-18 25-47 0-25Z" fill="#ac737a"/>' : key === "photos" ? '<path d="m100 75 200 12-15 230-200-12Z"/><path d="m118 103 155 10-10 150-155-10Z"/><circle cx="225" cy="150" r="18"/><path d="m112 241 43-52 39 36 34-22 35 38"/>' : '<path d="m70 150 130-55 130 55v150l-130 45-130-45Zm130-55v150m-130 55 130-55 130 55M95 175l65-27v74l-65 27Z"/>'}</g></svg>`)}`;
const destinations = [
  ["scenes", "生活场景", "那些一起住过、走过的地方"],
  ["photos", "照片抽屉", "轻轻抽出一张，有你的时光"],
  ["letters", "手写信", "把想说的话，慢慢折成一封信"],
  ["backup", "回忆备份", "给我们的故事，留一份副本"],
  ["settings", "名字与纪念日", "把两个人的名字写在小屋上"],
  ["contact", "联系与投稿", "小小的建议，也值得认真收好"],
] as const;

export function QuickNavigation({ memories, onAction, onOpen, inactive }: { memories: Memory[]; onAction: (action: HomeAction) => void; onOpen: (open: boolean) => void; inactive: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<QuickItem[]>([]);
  const callback = useRef(onAction); callback.current = onAction;
  const opened = useRef(onOpen); opened.current = onOpen;
  useEffect(() => {
    const photo = memories.find(m => !m.deletedAt && m.kind !== "letter" && m.photos.length)?.photos[0];
    const url = photo ? URL.createObjectURL(photo.blob) : undefined;
    setItems(destinations.map(([key, label, desc]) => ({ key, label, desc, image: key === "photos" && url ? url : cardDrawing(key) })));
    return () => { if (url) URL.revokeObjectURL(url); };
  }, [memories]);
  useEffect(() => {
    if (!host.current || !items.length) return;
    opened.current(false);
    const instance = mountKnollMorphMenu(host.current, { items, onAction: key => callback.current(key as HomeAction), onOpenChange: value => opened.current(value) });
    return () => instance.destroy();
  }, [items]);
  return <div ref={host} className="quick-nav-host" data-quick-nav="true" inert={inactive}/>;
}
