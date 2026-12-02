"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import Book from "./Book";
import Closeup from "./Closeup";
import AlbumPanel, { AlbumDialog, AlbumSettings } from "./Album";
import { ALBUM_ROOMS, DEFAULT_PROFILE, today, daysTogether, exportAlbum, importAlbum, loadAlbum, saveMemory, saveProfile, type AlbumProfile, type Memory, type RoomId } from "@/lib/album";
import { SPOTS } from "@/lib/spots";
import { HandArrow, HandUnderline } from "./Hand";
import SlipEditor from "./SlipEditor";
import BookDirectory from "./BookDirectory";
import { newId, storeSlip, storeDatePage } from "@/lib/album";
import { editions, furniturePositions, type DatePage, type Edition } from "@/lib/dateEditions";
import { EditionLibrary, EditionNote } from "./EditionLibrary";
import { nextEditionState } from "@/lib/dateEditions";
import { houseStorageKey } from "@/lib/house-storage";
import { ROOMS } from "@/lib/rooms";
import { paperPointerStarts } from "@/lib/usePaperDrag";
import { book } from "@/lib/store";
import { buildTextures, type BookTextures } from "@/lib/textures";
import { projectedPage, resistPageEdge } from "@/lib/spring";
import ContactPanel from "./ContactPanel";
import LifeWorkspace, { LifeIcon, type LifeSection } from "./LifeWorkspace";
import { PixelToggle } from "./leibox/pixel/PixelToggle";
import { loadWorld, saveWorld } from "@/lib/album";
import { EMPTY_WORLD, type WorldSettings } from "@/lib/world";
import { GlassNavigation, QuickNavigation, type HomeAction } from "./RichNavigation";
import MemoryDates from "./MemoryDates";
import SharePanel from "./SharePanel";
import { useButtonSound } from "@/lib/useButtonSound";
import { loadSceneObjects } from "@/lib/paintObjects";
const FONT = "Caveat";
function AlbumIcon() {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 3 15 1-1 17-15-1Z"/><path d="m7 7 9 .5-.5 8-9-.5Z"/><path d="m7 14 3-3 2 2 2-3 2 4M8 18l6 .4"/></svg>;
}
export default function Experience({ storageOwner, pairStatus, onPair }: { storageOwner: string | null; pairStatus?:string; onPair:()=>void }) {
  const [currentDay, setCurrentDay] = useState("");
  const [profileReady, setProfileReady] = useState(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      clearTimeout(timer);
      setCurrentDay(today());
      const midnight = new Date();
      midnight.setHours(24, 0, 0, 0);
      timer = setTimeout(tick, Math.max(1, midnight.getTime() - Date.now()));
    };
    tick();
    document.addEventListener("visibilitychange", tick);
    return () => { clearTimeout(timer); document.removeEventListener("visibilitychange", tick); };
  }, []);
  const { enabled: soundEnabled, toggle: toggleSound, play: playSound } = useButtonSound();
  const [tex, setTex] = useState<BookTextures | null>(null);
  const [room, setRoom] = useState(0); // logical index
  const [open, setOpen] = useState(false);
  const [writing, setWriting] = useState<{ room: string; spot: string } | null>(null);
  const [album, setAlbum] = useState<RoomId | "all" | null>(null);
  const [albumStartNew, setAlbumStartNew] = useState(false);
  const [albumSelected, setAlbumSelected] = useState<string | null>(null);
  const [settings, setSettings] = useState(false);
  const [backup, setBackup] = useState(false);
  const [about, setAbout] = useState(false);
  const [contact, setContact] = useState(false);
  const [workspace, setWorkspace] = useState<LifeSection | null>(null);
  const [workspaceCreate, setWorkspaceCreate] = useState<"scene" | "photo" | "letter" | undefined>();
  const [datesOpen, setDatesOpen] = useState(false);
  const [archiveDay, setArchiveDay] = useState("");
  const [archiveScene, setArchiveScene] = useState<string>();
  const [sharing, setSharing] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [world, setWorld] = useState<WorldSettings>(EMPTY_WORLD);
  const [themeBusy, setThemeBusy] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRoot = useRef<HTMLDivElement>(null);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const [profile, setProfile] = useState<AlbumProfile>(DEFAULT_PROFILE);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [storageError, setStorageError] = useState("");
  const [backupMessage, setBackupMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const backupInput = useRef<HTMLInputElement>(null);
  const refresh = useCallback(async () => {
    const [data, nextWorld] = await Promise.all([loadAlbum(), loadWorld()]);
    setWorld(nextWorld);
    setMemories(data.memories); setProfile(data.profile); setProfileReady(true); setStorageError("");
  }, []);
  const [library,setLibrary]=useState(false);
  const [directory,setDirectory]=useState(false);
  const [editingSlip,setEditingSlip]=useState(false);
  const [noteOpen,setNoteOpen]=useState(false);
  const pages=world.datePages ?? [];
  const N=ROOMS.length+pages.length;
  const editionPage=pages[room-ROOMS.length];
  const edition=editionPage ? editions[editionPage.kind] : undefined;
  const names=[...ALBUM_ROOMS.map(p=>({id:p.id as string,name:p.name})),...pages.map(p=>({id:p.id,name:editions[p.kind].name}))];
  const savePage=async(p:DatePage)=>{setWorld(await storeDatePage(p));};
  const commit=(p:DatePage,reveal:boolean)=>{
    if(reveal&&p.kind==="cafe")playSound("tap");
    void savePage(p).catch(()=>setStorageError("这页还没保存成功，请再试一次。"));
  };
  const remember=(id:string)=>{try{localStorage.setItem(houseStorageKey("unfold.last-book-page"),id);}catch{}};
  const addPage=async(kind:Edition)=>{
    const p:DatePage={id:newId(),kind,progress:0,note:"",positions:furniturePositions.map(([x,y])=>[x,y])};
    const next=await storeDatePage(p);
    setWorld(next);setRoom(ROOMS.length+next.datePages!.findIndex(q=>p.id===q.id));
    book.f=book.target=0;book.velocity=0;
    setLibrary(false);remember(p.id);playSound("turn");
  };
  const modal = Boolean(directory || editingSlip || library || noteOpen || writing || album || settings || backup || about || contact || workspace || sharing || datesOpen);
  useEffect(() => { document.documentElement.dataset.theme = world.night ? "night" : "day"; }, [world.night]);
  const persistWorld = async (value: WorldSettings) => { await saveWorld(value); setWorld(value); };
  const homeAction = (action: HomeAction) => {
    setMenuOpen(false); setWorkspaceCreate(undefined);
    if (action === "scenes" || action === "photos" || action === "letters") setWorkspace(action);
    else if (action === "new-scene" || action === "new-photo" || action === "new-letter") { const kind = action === "new-scene" ? "scene" : action === "new-photo" ? "photo" : "letter"; setWorkspaceCreate(kind); setWorkspace(kind === "scene" ? "scenes" : kind === "photo" ? "photos" : "letters"); }
    else if (action === "settings") setSettings(true);
    else if (action === "backup") { setBackupMessage(""); setBackup(true); }
    else if (action === "share") setSharing(true);
    else if (action === "contact") setContact(true);
  };
  const drag = useRef({ startX: 0, startY: 0, startF: 0, previousTarget: 0, pixelsPerRoom: 200, active: false, committed: false, samples: [] as { f: number; time: number }[] });
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => { book.reducedMotion = preference.matches; };
    sync(); preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);
  const showAlbum = (room: RoomId | "all", startNew = false, memoryId: string | null = null) => {
    book.dragging = false; drag.current.active = false;
    setAlbumStartNew(startNew); setAlbumSelected(memoryId); setAlbum(room); setMenuOpen(false);
  };
  useEffect(() => {
    if (!menuOpen) return;
    const onPointer = (event: PointerEvent) => {
      if (!menuRoot.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); setMenuOpen(false); menuToggle.current?.focus(); }
    };
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("pointerdown", onPointer); window.removeEventListener("keydown", onKey); };
  }, [menuOpen]);
  useEffect(() => {
    const reload = () => void refresh().catch(error => setStorageError(error instanceof Error ? error.message : "无法读取本地相册。"));
    const offsetError=()=>setStorageError("摆件位置未能保存，请重试。");
    reload();window.addEventListener("pair-offset-error",offsetError);
    window.addEventListener("focus", reload);window.addEventListener("pair-refresh",reload);
    return () => {window.removeEventListener("focus", reload);window.removeEventListener("pair-refresh",reload);window.removeEventListener("pair-offset-error",offsetError);};
  }, [refresh]);
  // Draw every surface once the handwriting font is ready.
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        await Promise.all([loadSceneObjects(), document.fonts.load(`700 64px ${FONT}`), document.fonts.load(`500 64px ${FONT}`), document.fonts.load('400 64px "ZCOOL KuaiLe"', profile.names.join(" & "))]);
      } catch {
        /* fall back to whatever cursive font is around */
      }
      if (alive) setTex(buildTextures(`${FONT}, "ZCOOL KuaiLe", "Microsoft YaHei", sans-serif`, profile.names.join(" & ")));
    })();
    return () => {
      alive = false;
    };
  }, [profile.names[0], profile.names[1]]);
  useEffect(() => () => {
    if (!tex) return;
    [tex.front, tex.back, ...tex.rooms.flatMap(room => [room.left, room.right, room.floor, ...room.popups])].forEach(texture => texture.dispose());
  }, [tex]);
  const goTo = useCallback((logical: number) => {
    const li = Math.max(0, Math.min(N - 1, logical));
    book.target = N-1-li;
    remember(li<ROOMS.length?ROOMS[li].name:pages[li-ROOMS.length].id);
    setRoom(li);
  }, [N,pages]);
  const setBookOpen = useCallback((v: boolean) => {
    if(v && !open){
      let remembered:string|null=null;
      try{remembered=localStorage.getItem(houseStorageKey("unfold.last-book-page"));}catch{}
      const index=names.findIndex(p=>p.id===remembered);
      const next=index>=0?index:0;
      setRoom(next);book.f=book.target=N-1-next;book.velocity=0;
    }
    book.openTarget = v ? 1 : 0;
    setOpen(v);
  }, [N,open,names]);
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      const target = (ev.composedPath()[0] ?? ev.target) as HTMLElement;
      if (ev.composedPath().some(node => node instanceof Element && node.matches(".glass-home-navigation, [data-quick-nav]"))) return;
      if (ev.defaultPrevented || modal || menuOpen || quickOpen || target?.closest("input, select, textarea, a, [data-quick-nav], .glass-home-navigation") || (target?.closest("button") && ["Enter", " "].includes(ev.key))) return;
      if (["ArrowRight", "ArrowLeft", "Enter", " ", "Escape"].includes(ev.key)) ev.preventDefault();
      if (ev.key === "ArrowRight") {
        if (!open || room < N - 1) playSound("turn");
        if (!open) setBookOpen(true);
        else goTo(room + 1);
      } else if (ev.key === "ArrowLeft") {
        if (open) {
          playSound("turn");
          if (room === 0) setBookOpen(false);
          else goTo(room - 1);
        }
      } else if (ev.key === "Enter" || ev.key === " ") {
        playSound("turn");
        setBookOpen(!open);
      } else if (ev.key === "Escape" && open) { playSound("turn"); setBookOpen(false); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, room, goTo, setBookOpen, modal, menuOpen, quickOpen, playSound]);
  // A tap stays a tap until intent is clear. Release hands the finger's velocity to the spring.
  const onDown = (ev: React.PointerEvent) => {
    if (paperPointerStarts.has(ev.nativeEvent) || !ev.isPrimary || ev.button !== 0 || modal) return;
    drag.current = { startX: ev.clientX, startY: ev.clientY, startF: book.f, previousTarget: book.target, pixelsPerRoom: Math.max(160, Math.min(300, ev.currentTarget.clientWidth * 0.62)), active: true, committed: false, samples: [{ f: book.f, time: ev.timeStamp }] };
    (ev.target as HTMLElement).setPointerCapture?.(ev.pointerId);
  };
  const onMove = (ev: React.PointerEvent) => {
    const gesture = drag.current;
    if (!gesture.active || !open) return;
    const dx = ev.clientX - gesture.startX;
    const dy = ev.clientY - gesture.startY;
    if (!gesture.committed) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { gesture.active = false; return; }
      if (Math.abs(dx) < 8) return;
      gesture.committed = true;
      gesture.startF = book.f - dx / gesture.pixelsPerRoom;
      gesture.samples = [{ f: book.f, time: ev.timeStamp }];
      book.dragging = true;
      book.velocity = 0;
    }
    book.f = resistPageEdge(gesture.startF + dx / gesture.pixelsPerRoom, N - 1);
    gesture.samples.push({ f: book.f, time: ev.timeStamp });
    gesture.samples = gesture.samples.filter(sample => ev.timeStamp - sample.time <= 100);
  };
  const onUp = (ev: React.PointerEvent) => {
    const gesture = drag.current;
    if (!gesture.active) return;
    gesture.active = false;
    if (!open) {
      if (Math.hypot(ev.clientX - gesture.startX, ev.clientY - gesture.startY) < 8) { playSound("turn"); setBookOpen(true); }
      return;
    }
    if (!gesture.committed) return;
    const first = gesture.samples[0];
    const last = gesture.samples[gesture.samples.length - 1];
    const velocity = ev.timeStamp - last.time > 100 || last.time <= first.time ? 0 : (last.f - first.f) / ((last.time - first.time) / 1000);
    book.dragging = false;
    book.velocity = book.reducedMotion ? 0 : Math.max(-6, Math.min(6, velocity));
    const nextRoom = N-1-projectedPage(book.f, book.velocity, N - 1);
    if (nextRoom !== room) playSound("turn");
    goTo(nextRoom);
  };
  const cancelDrag = useCallback(() => {
    const gesture = drag.current;
    if (!gesture.active) return;
    gesture.active = false; book.dragging = false; book.velocity = 0;
    if (gesture.committed) goTo(N-1-Math.round(gesture.previousTarget));
  }, [goTo]);
  useEffect(() => {
    window.addEventListener("blur", cancelDrag);
    return () => window.removeEventListener("blur", cancelDrag);
  }, [cancelDrag]);
  const current = ROOMS[room] ?? ROOMS[0];
  const currentRoom = ALBUM_ROOMS[room] ?? ALBUM_ROOMS[0];
  const kept = memories.filter(memory => !memory.deletedAt);
  const roomMemories = kept.filter(memory => memory.room === current.name);
  const latestMemory = roomMemories[0];
  const slipId=editionPage?.id??currentRoom.id;
  const defaults={
    name:edition?.name??currentRoom.name,
    title:edition?.theme??currentRoom.theme,
    subtitle:edition?.hint??"一张合照，一句悄悄话，都值得被好好收藏。",
  };
  const custom=world.slips?.[slipId]??{};
  const caption={...defaults,...custom};
  const editCaption=<button type="button" className="slip-edit" aria-label="编辑纸签文字" onClick={()=>setEditingSlip(true)}>编辑文字</button>;
  const days = daysTogether(profile.anniversary, currentDay || today());
  const covers = Object.fromEntries(ALBUM_ROOMS.map(room => [room.id, kept.find(memory => memory.room === room.id && memory.photos.length)?.photos[0]?.blob]));
  const closeAlbum = () => { setAlbum(null); book.zoomTarget = 0; };
  const persistMemory = async (memory: Memory) => {
    try { await saveMemory(memory); }
    catch { throw new Error("回忆未保存。请检查浏览器存储空间，或先导出相册备份。" ); }
    await refresh();
  };
  return (
    <main data-house-account={storageOwner ?? ""} className={`stage ${open ? "book-is-open" : "book-is-closed"}`}>
      <header className="topbar" inert={modal}>
        <div className="brand"><div className="wordmark">unfold<HandUnderline /></div><div className="brand-caption"><span>{profile.names.join(" & ")}</span><small>{days !== null ? `一起走过 ${days} 天` : "两个人，一本慢慢写的书"}</small></div></div>
        <nav className="home-tools" aria-label="小屋工具">
          <QuickNavigation memories={memories} onAction={homeAction} onOpen={setQuickOpen} inactive={modal}/>
          <div className="home-menu" ref={menuRoot} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setMenuOpen(false); }}>
            <button ref={menuToggle} className="home-menu-toggle" aria-label="小屋菜单" aria-expanded={menuOpen} aria-controls="home-menu-items" onClick={() => setMenuOpen(!menuOpen)}><span aria-hidden="true">···</span></button>
            <div className={`home-menu-items ${menuOpen ? "is-open" : ""}`} id="home-menu-items" aria-hidden={!menuOpen} inert={!menuOpen}>
              <span className="menu-heading">照顾我们的小屋</span>
              <button onClick={() => { setMenuOpen(false); setSettings(true); }}>名字与纪念日 <span>↗</span></button>
              <button onClick={() => { setMenuOpen(false); setBackup(true); setBackupMessage(""); }}>备份与导入 <span>↗</span></button>
              <button onClick={() => { setMenuOpen(false); setAbout(true); }}>关于这本书 <span>♡</span></button>
              <button onClick={() => { setMenuOpen(false); setContact(true); }}>联系与投稿 <span>↗</span></button>
              <button onClick={()=>{setMenuOpen(false);onPair();}}>双人小屋 <span>{pairStatus||"↗"}</span></button>
              <button onClick={() => homeAction("share")}>把回忆带给对方 <span>↗</span></button>
              <button type="button" data-sound-toggle aria-label="按键音效" aria-pressed={soundEnabled} onClick={toggleSound}>按键音效 <span>{soundEnabled ? "已开启" : "已关闭"}</span></button>
              <div className="menu-theme"><span>{world.night ? "月光小屋" : "日光小屋"}</span><div className="pixel-theme-control" aria-busy={themeBusy}><PixelToggle options={{ checked: !world.night, sound: false, onCheckedChange: checked => { playSound("theme"); setThemeBusy(true); void persistWorld({ ...world, night: !checked }).catch(() => setStorageError("日夜偏好保存失败，请重试。" )).finally(() => setThemeBusy(false)); } }}/></div></div>
              <small>{pairStatus ? "两个人，一本共同珍藏的书。" : "本地珍藏，记得为回忆留一份备份。"}</small>
            </div>
          </div>
        </nav>
      </header>
      {storageError && <div className="storage-error" role="alert">{storageError}<button onClick={() => void refresh().catch(() => {})}>重试读取</button></div>}
      <div className="canvas-wrap" inert={modal} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={cancelDrag} onLostPointerCapture={cancelDrag} onDoubleClick={() => setBookOpen(!open)}>
        {tex && (
          <Canvas orthographic flat linear dpr={[1, 2]} camera={{ position: [0, 2, 10], zoom: 200, near: 0.1, far: 100 }} gl={{ alpha: true, antialias: true }}>
            <Book key={N} datePages={pages} onNote={()=>setNoteOpen(true)} onCommit={commit} photos={Object.fromEntries(kept.filter(m=>m.photos.length).map(m=>[m.id,m.photos[0].blob]))}
              tex={tex}
              covers={covers}
              onSpot={(li) => {
                // move in on the spot, then open its close-up
                book.zoomTarget = 1;
                showAlbum(ROOMS[li].name as RoomId);
              }}
            />
            <ContactShadows position={[0, -0.04, 0]} scale={5} resolution={512} far={1.4} blur={2.4} opacity={0.32} color="#2a2350" frames={Infinity} />
          </Canvas>
        )}
        {!tex && <div className="loading">正在把回忆折成小屋…</div>}
      </div>
      <button
        inert={modal}
        aria-hidden={modal}
        className={`arrow arrow-left ${open ? "" : "is-off"} ${modal ? "is-hidden" : ""}`}
        data-sound="turn"
        aria-label={room === 0 ? "合上小屋" : "上一个房间"}
        onClick={() => (room === 0 ? setBookOpen(false) : goTo(room - 1))}
        disabled={!open}
      >
        <HandArrow flip />
      </button>
      <button
        inert={modal}
        aria-hidden={modal}
        className={`arrow arrow-right ${!open || room < N - 1 ? "" : "is-off"} ${modal ? "is-hidden" : ""}`}
        data-sound="turn"
        aria-label={open ? "下一个房间" : "打开小屋"}
        onClick={() => (open ? goTo(room + 1) : setBookOpen(true))}
        disabled={open && room === N - 1}
      >
        <HandArrow />
      </button>
      <footer className="caption" inert={modal}>
        {open ? (
          <>
            {edition && editionPage ? <div className="chapter-slip" key={editionPage.id}>
              <span className="slip-tape" aria-hidden="true"/>
              <div className="slip-meta"><span>CHAPTER {String(room+1).padStart(2,"0")} <i/> {caption.name}</span>{editCaption}</div>
              <div className="slip-story"><div><h1>{caption.title}</h1><p>{caption.subtitle}</p></div><span className="slip-heart" aria-hidden="true">♡</span></div>
              <div className="slip-actions"><button className="slip-open" onClick={()=>{const next=nextEditionState(editionPage);commit(next,next.progress>=.995);}}>{editionPage.progress>=.995?"再来一次":edition.action}</button><button className="slip-add" onClick={()=>setNoteOpen(true)}>照片和留言 ↗</button></div>
            </div> : <div className="chapter-slip" key={currentRoom.id}>
              <span className="slip-tape" aria-hidden="true" />
              <div className="slip-meta"><span>CHAPTER {String(room + 1).padStart(2, "0")} <i /> {caption.name}</span><span className="slip-meta-end">{latestMemory ? latestMemory.date.replaceAll("-", ".") : "等一段属于我们的故事"} {editCaption}</span></div>
              <div className="slip-story"><div><h1>{caption.title}</h1><p>{caption.subtitle}</p></div><span className="slip-heart" aria-hidden="true">♡</span></div>
              <div className="slip-actions"><button className="slip-open" onClick={() => showAlbum(currentRoom.id, false, latestMemory?.id ?? null)}>{latestMemory ? "打开这段回忆" : `翻开${currentRoom.spot}`} <span>↗</span></button><button className="slip-add" onClick={() => showAlbum(currentRoom.id, true)}>＋ 照片和留言</button></div>
            </div>}
            <div className="chapter-navigation"><button type="button" className="page-number directory-trigger" aria-haspopup="dialog" aria-label={`打开回忆目录，当前第 ${room+1} 页，共 ${N} 页`} onClick={()=>setDirectory(true)}><span>目录</span> {String(room + 1).padStart(2, "0")} <i>/</i> {String(N).padStart(2, "0")}</button><nav className="room-dots" aria-label="选择房间">{names.map((value, index) => <button key={value.id} aria-label={`前往${world.slips?.[value.id]?.name??value.name}`} aria-current={index === room ? "true" : undefined} onClick={() => goTo(index)} />)}</nav><span className="turn-hint">左右翻，慢慢看</span></div>
            {room === ROOMS.length - 1 && <button className="next-page-invite" onClick={() => showAlbum(currentRoom.id, true)}><span className="blank-page-icon" aria-hidden="true">＋</span><span>下一个故事，发生在哪里？<small>添一页回忆 ↗</small></span></button>}
          </>
        ) : (
          <div className="cover-caption">
            {profileReady && <button type="button" className={`cover-days${days === null ? " empty" : ""}`} onClick={() => setSettings(true)}>
              {days === null ? "＋ 记下在一起的那一天" : <>在一起的第 <strong>{days}</strong> 天</>}
            </button>}
            <span className="cover-eyebrow">{profile.names.join(" & ")}</span><h1 className="home-title">{profile.title}</h1><div className="room-mood">{kept.length || world.scenes.length ? `${world.scenes.length} 个生活场景 · ${kept.reduce((sum, m) => sum + m.photos.length, 0)} 张照片 · ${kept.filter(m => m.kind === "letter").length} 封信` : "把一起住过的地方、拍过的照片和写过的信，收进这本书。"} </div><button className="cover-open-button" data-sound="turn" onClick={() => setBookOpen(true)}>打开我们的小屋 <span>↗</span></button><span className="cover-key-hint">也可以轻点封面，或按 Enter</span></div>
        )}
      </footer>
      {open&&<button className="date-bookmark edition-bookmark" inert={modal} onClick={()=>setLibrary(true)} aria-label="添加约会场景">＋ 场景</button>}
      {library&&<EditionLibrary add={addPage} close={()=>setLibrary(false)}/>}
      {directory && <BookDirectory pages={pages} memories={memories} slips={world.slips} current={room} close={()=>setDirectory(false)} turn={index=>{setDirectory(false);goTo(index);if(index!==room)playSound("turn");}}/>}
      {editingSlip&&<SlipEditor custom={custom} defaults={defaults} close={()=>setEditingSlip(false)} save={async value=>setWorld(await storeSlip(slipId,value))}/>}
      {noteOpen&&editionPage&&<EditionNote page={editionPage} memories={kept} save={async value=>setWorld(await storeDatePage(value,"memory"))} close={()=>setNoteOpen(false)}/>}
      <button className="date-bookmark" inert={modal} onClick={() => setDatesOpen(true)}>日期签</button>
      {datesOpen && !album && !workspace && !writing && <MemoryDates memories={memories} scenes={world.scenes} date={archiveDay} select={setArchiveDay} playTap={playSound}
        onMemory={m => { setArchiveDay(m.date); showAlbum("all", false, m.id); }}
        onScene={id => { setArchiveScene(id); setArchiveDay(world.scenes.find(s => s.id === id)!.date); setWorkspaceCreate(undefined); setWorkspace("scenes"); }}
        close={() => { setDatesOpen(false); setArchiveScene(undefined); }}/>}
      <div className="home-footnote"><span><i /> 只属于这台设备的回忆</span></div>
      <GlassNavigation onAction={homeAction} inactive={modal}/>
      {workspace && <LifeWorkspace refresh={refresh} initialScene={datesOpen ? archiveScene : undefined} initialSection={workspace} initialCreate={workspaceCreate} world={world} memories={memories} profile={profile} onWorld={persistWorld} onSave={persistMemory} onClose={() => setWorkspace(null)} onNotes={room => { setWorkspace(null); setWriting({ room, spot: "journal" }); }}/>}
      {sharing && <SharePanel profile={profile} memories={memories} world={world} onClose={() => setSharing(false)}/>}
      {contact && <ContactPanel onClose={() => setContact(false)}/>}
      {album && <AlbumPanel refresh={refresh} detailBackLabel={datesOpen ? "回到那一天" : undefined} memories={memories} profile={profile} initialRoom={album} startNew={albumStartNew} initialMemoryId={albumSelected} onClose={closeAlbum} onSave={persistMemory} onNotes={room => { setAlbum(null); setWriting({ room, spot: "journal" }); }} />}
      {settings && <AlbumSettings profile={profile} onSave={async value => { await saveProfile(value); await refresh(); }} onClose={() => setSettings(false)} />}
      {backup && <AlbumDialog title="给回忆留一份备份" eyebrow="KEEP OUR MEMORIES SAFE" onClose={() => { if (!busy) setBackup(false); }} wide={false}>
        <div className="backup-body"><p>{pairStatus ? "照片、故事和小屋设置会在两人之间同步。你也可以导出一份备份。" : "照片、故事和小屋设置都保存在当前浏览器。导出一份备份，换浏览器或换电脑时，也能把回忆带走。"}</p>
          <div className="backup-option"><div><h2>导出完整相册</h2><p>包含照片、文字、设置和回收站里的回忆。</p></div><button className="album-button" disabled={busy} onClick={async () => { setBusy(true); setBackupMessage(""); try { await exportAlbum(); setBackupMessage("已发起备份下载，请在浏览器下载列表中确认文件已保存。"); } catch (error) { setBackupMessage(error instanceof Error ? error.message : "导出失败，请重试。"); } finally { setBusy(false); } }}>导出备份</button></div>
          <div className="backup-option"><div><h2>导入一份回忆</h2><p>相同编号的回忆会跳过，已有内容不会被覆盖。<br />空白小屋会同时恢复备份里的封面设置。</p></div><button className="album-button secondary" disabled={busy} onClick={() => backupInput.current?.click()}>选择备份文件</button></div>
          <input ref={backupInput} type="file" accept=".json,application/json" hidden aria-label="选择相册备份" onChange={async event => { const file = event.target.files?.[0]; if (!file) return; setBusy(true); setBackupMessage(""); try { const result = await importAlbum(file); await refresh(); setBackupMessage(`已导入 ${result.imported} 段回忆，跳过 ${result.skipped} 段已有回忆。`); } catch (error) { setBackupMessage(error instanceof Error ? error.message : "文件无法导入，请检查备份是否完整。"); } finally { setBusy(false); if (backupInput.current) backupInput.current.value = ""; } }} />
          {(busy || backupMessage) && <p className="backup-status" role="status">{busy ? "正在整理回忆，请稍等…" : backupMessage}</p>}
          <p className="album-help">清理网站数据会删除本地相册。请使用同一个浏览器和访问地址，并定期导出备份。照片备份不包含原版小纸条。</p>
        </div>
      </AlbumDialog>}
      {about && <AlbumDialog title="一本慢慢写的回忆书" eyebrow="ABOUT OUR LITTLE HOME" onClose={() => setAbout(false)} wide={false}>
        <div className="about-book"><span className="about-heart" aria-hidden="true">♡</span><p>把一起走过的地方、吃过的晚餐，<br />和那些普通又闪闪发光的日子，折进一本书里。</p><p className="album-help">照片和故事保存在当前浏览器中。<br />请定期通过「备份与导入」导出一份回忆。</p><div className="about-credit"><span>小屋制作与维护</span><strong>小段Ryan</strong></div></div>
      </AlbumDialog>}
      {writing && SPOTS[writing.room]?.[writing.spot] && (
        <Closeup
          room={writing.room}
          spotKey={writing.spot}
          spot={SPOTS[writing.room][writing.spot]}
          onClose={() => {
            setWriting(null);
            book.zoomTarget = 0;
          }}
        />
      )}
    </main>
  );
}
