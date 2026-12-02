"use client";
import { useEffect,useRef,useState } from "react";
import { AlbumDialog, LocalImage } from "./Album";
import { editions,furniturePositions,type Edition,type DatePage } from "@/lib/dateEditions";
import { isStop, stops } from "@/lib/journeys/places";
import { dives,isDive } from "@/lib/dives/catalog";
import { diveBackdrop } from "@/lib/dives/room";
import { drawEdition } from "@/lib/editionArt";
import { prompts } from "@/lib/editionPrompts";
import { renderJourneyBackdrop } from "@/lib/journeys/art";
import { MAX_PHOTOS, preparePhotos, type Memory } from "@/lib/album";

function Sample({kind}:{kind:Edition}){
  const c=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const ctx=c.current?.getContext("2d");
    if(!ctx)return;
    drawEdition(ctx,{id:"",kind,progress:0,note:"",positions:furniturePositions},0,0);
    if(isStop(kind)||isDive(kind)){
      ctx.save();
      ctx.globalCompositeOperation="destination-over";
      // Compose the whole landscape on its own surface before placing it behind the cutout.
      const background=document.createElement("canvas");
      background.width=background.height=200;
      const back=background.getContext("2d")!;
      if(isDive(kind))diveBackdrop(back,kind,true);
      else renderJourneyBackdrop(back,kind,true);
      ctx.drawImage(background,0,0);ctx.restore();
    }
  },[kind]);
  return <canvas aria-hidden="true" ref={c} width={200} height={200}/>;
}
const previousGroups = {
  hotpot:"便利店与热锅", market:"城市漫游", park:"山野水岸", track:"游乐运动", aquarium:"手作与展馆", station:"城市漫游",
  cafe:"风味小店", wheel:"游乐运动", moving:"节日与日常", coast:"山野水岸", books:"城市漫游",
  bakery:"风味小店", florist:"手作与展馆", records:"手作与展馆", pottery:"手作与展馆", postoffice:"城市漫游", darkroom:"手作与展馆", sewing:"手作与展馆",
  gelato:"街头小吃", ramen:"街头小吃", teahouse:"风味小店", glasshouse:"山野水岸", camp:"山野水岸", beacon:"山野水岸", observatory:"手作与展馆", kitefield:"游乐运动", canal:"城市漫游", gondola:"山野水岸", snowcabin:"节日与日常", carousel:"游乐运动",
};
const places = (Object.keys(editions) as Edition[]).map(kind=>{
  const entry=editions[kind];
  const group="group" in entry ? entry.group : previousGroups[kind as keyof typeof previousGroups];
  const city=isDive(kind) ? dives[kind].place : isStop(kind) && stops[kind][0]!=="日常约会" ? stops[kind][1] : "";
  return {kind,group,city,search:normalize(entry.name+" "+entry.words+" "+group)};
});
function normalize(value:string){return value.normalize("NFKC").toLowerCase().replace(/[‐‑–—·'’-]/g,"");}
const groups=[...new Set(places.map(p=>p.group))];
const pageSize=16;

export function EditionLibrary({add,close}:{add:(k:Edition)=>Promise<void>;close:()=>void}){
  const [q,query]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState("");
  const [group,setGroup]=useState(""),[city,setCity]=useState(""),[page,setPage]=useState(0);
  const top=useRef<HTMLInputElement>(null);
  const terms=normalize(q).trim().split(/\s+/).filter(Boolean);
  const scoped=places.filter(p=>!group || p.group===group);
  const cities=[...new Set(scoped.map(p=>p.city).filter(Boolean))];
  const results=scoped.filter(p=>(!city||p.city===city) && terms.every(word=>p.search.includes(word)));
  const pages=Math.ceil(results.length/pageSize);
  function turn(next:number){
    setPage(next);
    top.current?.focus({preventScroll:true});top.current?.scrollIntoView({block:"center"});
  }
  return <AlbumDialog title="添一页约会场景" eyebrow="" onClose={close} wide={false}><div className="edition-picker">
    <input ref={top} type="search" placeholder="搜城市或地点，如「杭州 西湖」「711」" aria-label="搜索约会场景" value={q} onChange={e=>{query(e.target.value);setPage(0);}}/>
    <div className="edition-filters">
      <label className="edition-group">主题<select aria-label="场景主题" value={group} onChange={e=>{setGroup(e.target.value);setCity("");setPage(0);}}>
        <option value="">全部主题</option>{groups.map(value=><option key={value}>{value}</option>)}
      </select></label>
      {cities.length>0 && <label className="edition-group">{group==="潜水"?"地区":"城市"}<select aria-label={group==="潜水"?"潜水地区":"旅行城市"} value={city} onChange={e=>{setCity(e.target.value);setPage(0);}}>
        <option value="">{group==="潜水"?"全部地区":"全部城市"}</option>{cities.map(value=><option key={value}>{value}</option>)}
      </select></label>}
    </div>
    <small className="edition-result-count" role="status">{results.length} 个地点{pages>1 && ` · 第 ${page+1} / ${pages} 页`}</small>
    {results.slice(page*pageSize,(page+1)*pageSize).map(({kind})=><button data-sound="manual" className="edition-place" key={kind} disabled={busy} aria-label={"加入"+editions[kind].name} onClick={async()=>{
      setBusy(true);try{await add(kind);}catch{setError("书页还没存好，请再试一次。");setBusy(false);}
    }}><Sample kind={kind}/><span><strong>{editions[kind].name}</strong><small>{isStop(kind)?stops[kind][6]:editions[kind].hint}</small></span><b aria-hidden="true">＋</b></button>)}
    {pages>1&&<nav className="edition-pagination" aria-label="场景列表分页">
      <button type="button" data-sound="turn" disabled={!page||busy} onClick={()=>turn(page-1)}>上一页</button><span>{page+1} / {pages}</span>
      <button type="button" data-sound="turn" disabled={page+1===pages||busy} onClick={()=>turn(page+1)}>下一页</button>
    </nav>}
    {!results.length&&<p>没有找到地点，可以换个关键词，或选择全部主题和城市。</p>}{error&&<p role="alert">{error}</p>}
  </div></AlbumDialog>;
}
export function EditionNote({page,memories,save,close}:{page:DatePage;memories:Memory[];save:(p:DatePage)=>Promise<void>;close:()=>void}){
  const [note,setNote]=useState(page.note),[photoId,setPhoto]=useState(page.photoId??""),[busy,setBusy]=useState(false),[error,setError]=useState("");
  const [photos,setPhotos]=useState(page.photos ?? []);
  const fileInput=useRef<HTMLInputElement>(null);
  async function addPhotos(files:File[]){
    if(!files.length)return;
    if(photos.length+files.length>MAX_PHOTOS){setError("每页最多可放 12 张照片。");return;}
    setBusy(true);setError("");
    try{
      const added=await preparePhotos(files);
      setPhotos(previous=>[...previous,...added]);
    }catch(e){setError(e instanceof Error?e.message:"照片读取失败。");}
    finally{setBusy(false);}
  }
  return <AlbumDialog title={editions[page.kind].note} eyebrow={editions[page.kind].name} onClose={close} wide={false}><form className="edition-note" onSubmit={async e=>{
    e.preventDefault();setBusy(true);try{await save({...page,note,photoId,photos});close();}catch{setError("留言还没存好，请再试一次。");setBusy(false);}
  }}>
    <div className="edition-photos">
      {photos.map((photo,i)=><figure key={photo.id}><LocalImage photo={photo} alt={`本页照片 ${i+1}`}/>
        <button type="button" disabled={busy} aria-label={`移除照片 ${i+1}`} onClick={()=>setPhotos(photos.filter(p=>p.id!==photo.id))}>×</button></figure>)}
    </div>
    <input type="file" hidden ref={fileInput} multiple accept="image/jpeg,image/png,image/webp" aria-label="选择本页照片" onChange={e=>{
      const files=Array.from(e.target.files??[]);e.target.value="";void addPhotos(files);
    }}/>
    <button type="button" className="album-button secondary" disabled={busy||photos.length>=MAX_PHOTOS} onClick={()=>fileInput.current?.click()}>＋ 添加照片</button>
    <label>{prompts[page.kind]}<textarea rows={5} maxLength={1600} placeholder="留给你的话…" value={note} onChange={e=>setNote(e.target.value)}/></label>
    {page.kind==="moving"&&<label>纸箱里的相框<select value={photoId} onChange={e=>setPhoto(e.target.value)}><option value="">{photos.length?"本页第一张照片":"手绘风景"}</option>{memories.filter(m=>!m.deletedAt&&m.photos.length).map(m=><option key={m.id} value={m.id}>{m.title}</option>)}</select></label>}
    {error&&<p role="alert">{error}</p>}<button disabled={busy} className="album-button">收好这页回忆</button>
  </form></AlbumDialog>;
}
