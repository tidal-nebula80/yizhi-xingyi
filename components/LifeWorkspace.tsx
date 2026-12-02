"use client";

import { useEffect, useRef, useState } from "react";
import AlbumPanel, { AlbumDialog } from "./Album";
import SceneStudio, { SceneStage } from "./SceneStudio";
import { GlassFolder, BuildCelebration, HeartSelection, BlobImage } from "./WorldEffects";
import type { AlbumProfile, Memory, RoomId } from "@/lib/album";
import { ALBUM_ROOMS, flowerIsOpen, hasRoseSeal } from "@/lib/album";
import { sceneIncludesMemory, type LifeScene, type WorldSettings } from "@/lib/world";
import { changeView } from "@/lib/viewMotion";
import { LiquidSceneMenu } from "./RichNavigation";
import SharePanel from "./SharePanel";
import MorphText from "./MorphText";

export type LifeSection = "scenes" | "photos" | "letters";
export function LifeIcon({ kind }: { kind: LifeSection }) {
  return <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{kind === "scenes" ? <><path d="m3 10 9-7 9 7v11H3Z"/><path d="M9 21v-8h6v8M3 10l9 5 9-5M12 3v12"/></> : kind === "photos" ? <><rect x="3" y="3" width="18" height="18" rx="3"/><path d="m3 16 6-6 6 6 3-3 3 3"/><circle cx="16" cy="8" r="1.5"/></> : <><rect x="2" y="5" width="20" height="15" rx="2"/><path d="m2 6 10 8L22 6M2 20l7-7m13 7-7-7"/></>}</svg>;
}
const sections = [["scenes", "生活场景"], ["photos", "我们的照片"], ["letters", "手写信"]] as const;

export default function LifeWorkspace({ initialSection, initialCreate, initialScene, refresh, world, memories, profile, onWorld, onSave, onClose, onNotes }: { initialSection: LifeSection; initialScene?: string; refresh: () => Promise<void>; initialCreate?: "scene" | "photo" | "letter"; world: WorldSettings; memories: Memory[]; profile: AlbumProfile; onWorld: (world: WorldSettings) => Promise<void>; onSave: (memory: Memory) => Promise<void>; onClose: () => void; onNotes: (room: RoomId) => void }) {
  const [section, setSection] = useState<LifeSection>(initialSection);
  const [sceneId, setSceneId] = useState<string | undefined>(initialScene ?? world.activeSceneId);
  const [studio, setStudio] = useState<LifeScene | "new" | null>(initialCreate === "scene" ? "new" : null);
  const [panel, setPanel] = useState<{ room: RoomId | "all"; kind: "photo" | "letter"; sceneId?: string; new?: boolean; id?: string; photoId?: string } | null>(initialCreate === "photo" || initialCreate === "letter" ? { room: "all", kind: initialCreate, new: true } : null);
  const [share, setShare] = useState<string | null>(null);
  const [storyLens, setStoryLens] = useState<"place" | "photo" | "letter">("place");
  const [storyExpanded, setStoryExpanded] = useState(false);
  const [folder, setFolder] = useState<string | null>(null);
  const [celebrate, setCelebrate] = useState("");
  const scene = world.scenes.find(s => s.id === sceneId) ?? world.scenes[0];
  const returnPosition = useRef<{ trigger?: string; top: number } | null>(null);
  const workspace = useRef<HTMLDivElement>(null);
  const [expandedShelf, setExpandedShelf] = useState<string | null>(null);
  const kept = memories.filter(m => !m.deletedAt);
  const photos = kept.filter(m => m.kind !== "letter");
  const letters = kept.filter(m => m.kind === "letter");
  const linkedMemories = scene ? kept.filter(m => sceneIncludesMemory(scene, m)).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt) : [];
  const planted = linkedMemories.filter(m => m.kind !== "letter" && m.photos.length);
  const flowerMemory = planted.find(m => m.photos.some(flowerIsOpen)) ?? planted[0];
  const flowerPhoto = flowerMemory?.photos.find(flowerIsOpen) ?? flowerMemory?.photos[0];
  const lensMemory = linkedMemories.find(m => storyLens === "letter" ? m.kind === "letter" : m.kind !== "letter" && m.photos.length);
  const lensText = storyLens === "place" ? scene?.story || "那扇窗、那盏灯，和住在这里的我们。" : lensMemory && hasRoseSeal(lensMemory) ? "打开玫瑰封印，读读这封信。" : lensMemory?.story || (storyLens === "photo" ? "把一张合照安放进来，画面之外的话也会留在这里。" : "留一封信，让这个地方也记得你的心事。");
  useEffect(() => { setStoryExpanded(false); }, [sceneId, storyLens]);
  useEffect(() => { if (!celebrate) return; const timer = setTimeout(() => setCelebrate(""), 2600); return () => clearTimeout(timer); }, [celebrate]);
  const openMemory = (memory: Memory, photoId?: string) => {
    if (section === "scenes" && workspace.current) {
      returnPosition.current = {
        trigger: (document.activeElement as HTMLElement | null)?.dataset.sceneTrigger,
        top: workspace.current.closest(".album-dialog")?.scrollTop ?? 0,
      };
    }
    setPanel({ room: "all", kind: memory.kind === "letter" ? "letter" : "photo", id: memory.id, photoId });
  };
  async function pickUpLetter(button: HTMLButtonElement, letter: Memory) {
    const gallery = button.parentElement;
    if (!gallery || gallery.querySelector("[data-picking-up]")) return;

    button.dataset.pickingUp = "";
    const paper = button.querySelector(".envelope-paper");
    const lift = paper?.getAnimations?.().find(animation =>
      "animationName" in animation && animation.animationName === "envelope-pickup"
    );
    if (lift) {
      // A motion preference change can cancel the lift while the envelope is in hand.
      await lift.finished.catch(() => {});
    }
    if (button.isConnected) openMemory(letter);
  }
  useEffect(() => {
    const saved = returnPosition.current;
    if (panel || !saved || !workspace.current) return;
    const element = workspace.current;
    const frame = requestAnimationFrame(() => {
      const target = saved.trigger && element.querySelector<HTMLElement>(
        `[data-scene-trigger="${CSS.escape(saved.trigger)}"]`
      );
      if (target) target.focus({ preventScroll: true });
      element.closest(".album-dialog")?.scrollTo({ top: saved.top, behavior: "instant" });
      returnPosition.current = null;
    });
    return () => cancelAnimationFrame(frame);
  }, [panel]);
  const add = (kind: "photo" | "letter", target?: LifeScene, room: RoomId | "all" = "all") => { setPanel({ kind, new: true, room: target?.room ?? room, sceneId: target?.id }); };
  if (studio) return <SceneStudio initial={studio === "new" ? undefined : studio} memories={memories} onClose={() => setStudio(null)} onSave={async value => {
    const exists = world.scenes.some(s => s.id === value.id);
    if (!exists && world.scenes.length >= 200) throw new Error("已经收藏了 200 个场景，请先编辑已有场景。");
    await onWorld({ ...world, activeSceneId: value.id, scenes: exists ? world.scenes.map(s => s.id === value.id ? value : s) : [...world.scenes, value] });
    setSceneId(value.id); setStudio(null); setSection("scenes"); setCelebrate("我们的地方，搭好了");
  }} />;
  if (share) return <SharePanel profile={profile} memories={memories} world={world} initial={{ kind: "scene", id: share }} onClose={() => setShare(null)}/>;
  if (panel) return <AlbumPanel refresh={refresh} initialPhotoId={panel.photoId} memories={memories} profile={profile} initialRoom={panel.room} initialKind={panel.kind} initialSceneId={panel.sceneId} scenes={world.scenes} startNew={panel.new} initialMemoryId={panel.id} detailBackLabel={panel.id ? (section === "scenes" ? "回到这个场景" : section === "photos" ? "回到照片抽屉" : "回到信箱") : undefined} onClose={() => setPanel(null)} onSave={onSave} onGoScene={id => { if (id !== scene?.id) returnPosition.current = null; setSceneId(id); setSection("scenes"); setPanel(null); }} onNotes={onNotes} />;
  return <AlbumDialog title={profile.title} eyebrow={profile.names.join(" & ")} onClose={onClose}>
    <div className="life-workspace" ref={workspace}>
      <nav className="life-tabs" aria-label="回忆的三个角落">{sections.map(([key, label]) => <button key={key} aria-pressed={section === key} onClick={() => { changeView(() => { setSection(key); workspace.current?.closest(".album-dialog")?.scrollTo({ top: 0, behavior: "instant" }); }); }}><LifeIcon kind={key}/>{label}<small>{key === "scenes" ? world.scenes.length : key === "photos" ? photos.length : letters.length}</small></button>)}</nav>
      <div className="life-pages">
      {section === "scenes" ? <>
        <div className="life-section-heading"><div><h2>{scene ? scene.name : "从一个有我们的地方开始"}</h2><p>{scene ? "点房间里的相框或信封，翻看当时的回忆。" : "选一个你们生活过的地方，把它折进书里。"}</p></div><button className="album-button" onClick={() => setStudio("new")}>＋ 搭建新场景</button></div>
        {world.scenes.length > 1 && <div className="scene-chapters" aria-label="选择生活场景">{world.scenes.map((s, i) => <button key={s.id} aria-pressed={scene?.id === s.id} onClick={() => setSceneId(s.id)}><span>{String(i + 1).padStart(2, "0")}</span>{s.name}</button>)}</div>}
        {scene ? <><div className="scene-living"><div className="scene-living-preview"><SceneStage scene={scene} memories={kept} onOpen={openMemory}/>{flowerMemory && flowerPhoto && <button className="window-flower" data-scene-trigger="flower" aria-label={`${flowerIsOpen(flowerPhoto) ? "盛开的纸花" : "窗台的新芽"}，翻看「${flowerMemory.title}」背面`} onClick={() => openMemory(flowerMemory, flowerPhoto.id)}>
          <svg viewBox="0 0 58 78" aria-hidden="true"><path d="M29 57V29" fill="none" stroke="#597456" strokeWidth="3"/><path d="M29 48Q10 48 10 33Q28 34 29 48M29 39Q32 23 47 24Q46 37 29 39" fill="#829b77"/>
          {flowerIsOpen(flowerPhoto) && <g fill="#d78a9d" stroke="#9b596c" strokeWidth="1.3">{[0,72,144,216,288].map(angle => <ellipse key={angle} cx="29" cy="15" rx="7" ry="11" transform={`rotate(${angle} 29 24)`}/>)}<circle cx="29" cy="24" r="5" fill="#f5d59e"/></g>}
          <path d="M13 54h32l-5 19H18Z" fill="#cb9c86" stroke="#846750"/><path d="M12 53h34v5H12Z" fill="#e3bbaa" stroke="#846750"/></svg>
        </button>}<LiquidSceneMenu onAction={action => { if (action === "edit") setStudio(scene); else if (action === "share") setShare(scene.id); else add(action, scene); }}/></div><aside><span className="album-eyebrow">{scene.date.replaceAll("-", ".")} · {scene.place || "我们的小世界"}</span><div className="story-lenses" aria-label="从不同角落读故事">{([['place','住过的地方'],['photo','照片里的我们'],['letter','写给你的话']] as const).map(([key,label]) => <button key={key} aria-pressed={storyLens === key} onClick={() => setStoryLens(key)}><MorphText text={storyLens === key ? label : key === "place" ? "场景" : key === "photo" ? "照片" : "信"}/></button>)}</div>{!storyExpanded && <HeartSelection><p className="scene-story"><MorphText text={lensText.length > 180 ? lensText.slice(0, 180) + "…" : lensText}/></p></HeartSelection>}{lensText.length > 180 && <><button className="story-expand" aria-expanded={storyExpanded} onClick={() => setStoryExpanded(!storyExpanded)}>{storyExpanded ? "把故事轻轻收起" : "读完这段故事 ↗"}</button>{storyExpanded && <HeartSelection><p className="scene-full-story">{lensText}</p></HeartSelection>}</>}{storyLens !== "place" && lensMemory && <button className="story-lens-open" data-scene-trigger="lens" onClick={() => openMemory(lensMemory)}>打开「{lensMemory.title}」 ↗</button>}<div className="album-actions"><button className="album-button" onClick={() => add("photo", scene)}>放一张照片</button><button className="album-button secondary" onClick={() => add("letter", scene)}>留一封信</button><button className="album-text-button" onClick={() => setStudio(scene)}>布置这个地方 ↗</button></div></aside></div>
        {linkedMemories.length > 0 && <section className="scene-shelf" aria-labelledby="scene-shelf-title">
          <header><h3 id="scene-shelf-title">留在这里的回忆</h3><span>{linkedMemories.length} 段</span></header>
          <div className="scene-shelf-grid">
            {(expandedShelf === scene.id ? linkedMemories : linkedMemories.slice(0, 6)).map(memory => {
              const letter = memory.kind === "letter";
              return <button className="scene-shelf-card" key={memory.id} data-scene-trigger={`card-${memory.id}`} onClick={() => openMemory(memory)}>
                <span className={letter ? "shelf-envelope" : "shelf-print"} aria-hidden="true">
                  {letter ? <i>♡</i> : memory.photos[0] ? <BlobImage photo={memory.photos[0]} alt="" /> : <LifeIcon kind="photos"/>}
                </span>
                <span className="shelf-caption"><small>{letter ? "手写信" : memory.photos.length ? `${memory.photos.length} 张照片` : "故事"} · <time dateTime={memory.date}>{memory.date.replaceAll("-", ".")}</time></small><strong>{memory.title}</strong></span>
              </button>;
            })}
          </div>
          {linkedMemories.length > 6 && <button className="album-text-button" aria-expanded={expandedShelf === scene.id} onClick={() => setExpandedShelf(expandedShelf === scene.id ? null : scene.id)}>{expandedShelf === scene.id ? "收起" : `查看其余 ${linkedMemories.length - 6} 段回忆`}</button>}
        </section>}</> : <div className="scene-empty"><svg viewBox="0 0 300 180" fill="none" aria-hidden="true"><path d="m50 65 100-40 100 40v76l-100 30-100-35Z" fill="#e9ded6" stroke="#9e8b82"/><path d="M150 25v84L50 136m100-27 100 32" stroke="#9e8b82"/><path d="m75 77 36-14v37l-36 13Z" fill="#faf7eb" stroke="#9e8b82"/><path d="m186 125 12-26 15 27m-15-27V83" stroke="#9e8b82"/><path d="M194 85c-18-13 1-25 5-14 15-12 26 9-5 14Z" fill="#c99599"/></svg><h3>第一间出租屋，常去的咖啡店，或一次旅行</h3><p>手动布置一处生活过的角落，把照片和信一起安放进去。</p><button className="album-button secondary" onClick={() => setStudio("new")}>搭建我们的第一个地方 ↗</button></div>}
      </> : section === "photos" ? <>
        <div className="life-section-heading"><div><h2>照片抽屉</h2><p>点开房间的文件夹，再抽出一张照片。</p></div><button className="album-button" onClick={() => add("photo")}>＋ 收藏照片</button></div>
        <div className="folder-gallery">{ALBUM_ROOMS.map(room => { const records = photos.filter(m => m.room === room.id); return <GlassFolder key={room.id} title={room.name} subtitle={`${records.reduce((n, m) => n + m.photos.length, 0)} 张照片 · ${records.length} 段故事`} memories={records} open={folder === room.id} onToggle={() => setFolder(folder === room.id ? null : room.id)} onPick={openMemory} onBrowse={() => setPanel({ room: room.id, kind: "photo" })} onAdd={() => add("photo", undefined, room.id)}/>; })}</div>
        <button className="album-text-button" onClick={() => setPanel({ room: "all", kind: "photo" })}>展开全部照片与回收站 ↗</button>
      </> : <>
        <div className="life-section-heading"><div><h2>我们的信箱</h2><p>选一封信，亲手展开信纸。</p></div><button className="album-button" onClick={() => add("letter")}>＋ 写一封信</button></div>
        {letters.length ? <div className="letter-gallery">{letters.map(letter => (
          <button type="button" className="letter-envelope-card" key={letter.id} onClick={event => void pickUpLetter(event.currentTarget, letter)}>
            <span className="envelope-paper" aria-hidden="true">
              {hasRoseSeal(letter) && <span className="envelope-wax">
                <img src="/stationery/rose-wax.webp" alt="" width="78" height="78" />
              </span>}
            </span>
            <span className="envelope-caption">
              <strong>{letter.title}</strong>
              <span className="envelope-credit">
                <span>{letter.author} 写给 {letter.recipient || "你"}</span>
                <time dateTime={letter.date}>{letter.date.replaceAll("-", ".")}</time>
              </span>
              <span className="envelope-open" aria-hidden="true">↗</span>
            </span>
            {hasRoseSeal(letter) && <span className="envelope-sr">玫瑰封印</span>}
          </button>
        ))}</div> : <div className="letter-empty"><span aria-hidden="true">♡</span><h3>一封信，也是一间心里的小屋</h3><p>写给今天的你，也写给以后的我们。</p><button className="album-button secondary" onClick={() => add("letter")}>写下第一句</button></div>}
        <button className="album-text-button" onClick={() => setPanel({ room: "all", kind: "letter" })}>全部信件与回收站 ↗</button>
      </>}
      </div>
    </div>
    {celebrate && <BuildCelebration title={celebrate}/>}
  </AlbumDialog>;
}
