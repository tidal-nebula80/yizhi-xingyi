"use client";
import { useEffect,useMemo,useRef } from "react";
import { useFrame,type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { drawEdition,type Hit } from "@/lib/editionArt";
import { nextEditionState, type DatePage } from "@/lib/dateEditions";
import { trackAngle } from "@/lib/outingArt";
import { book } from "@/lib/store";
import { focusOf } from "@/lib/fold";
import { paperPointerStarts } from "@/lib/usePaperDrag";

import { isStop, stops } from "@/lib/journeys/places";
import { journeyPose } from "@/lib/journeys/movement";
import { dives,isDive } from "@/lib/dives/catalog";
import { atlas, isAtlas } from "@/lib/atlas";
export default function EditionPaper({page,room,photo,onCommit,onNote,onSky}:{page:DatePage;room:number;photo?:Blob;onNote:()=>void;onSky:(v:number)=>void;onCommit:(p:DatePage,reveal:boolean)=>void}){
  const surface=useMemo(()=>{
    const canvas=document.createElement("canvas");canvas.width=canvas.height=640;
    const texture=new THREE.CanvasTexture(canvas);
    texture.colorSpace=THREE.SRGBColorSpace;
    texture.generateMipmaps=false;
    texture.minFilter=THREE.LinearFilter;
    return {ctx:canvas.getContext("2d")!,texture};
  },[]);
  const bitmap=useRef<ImageBitmap|null>(null);
  const draft=useRef(page),display=useRef(page.progress),dirty=useRef(true),hits=useRef<Hit[]>([]);
  const cancel=useRef<null|(()=>void)>(null);
  useEffect(()=>{draft.current=page;dirty.current=true;},[page]);
  useEffect(()=>()=>{cancel.current?.();surface.texture.dispose();},[surface]);
  useEffect(()=>{
    let alive=true;bitmap.current=null;dirty.current=true;
    if(photo)void createImageBitmap(photo).then(img=>{if(alive){bitmap.current=img;dirty.current=true;}else img.close();}).catch(()=>{});
    return ()=>{alive=false;bitmap.current?.close();bitmap.current=null;};
  },[photo]);
  const last=useRef(-1), speed=useRef(0), scrubbing=useRef(false);
  useFrame(({clock},dt)=>{
    if(book.open<.91 || focusOf(room,book.f)<.03)return;
    const dest=draft.current.progress, difference=dest-display.current;
    const anim=Math.abs(difference)>.0005 || Math.abs(speed.current)>.006;
    if(anim && !book.reducedMotion && !scrubbing.current){
      // Exact critically damped step: retargeting retains the current velocity.
      const h=Math.min(dt,.06), rate=10.5, decay=Math.exp(-rate*h);
      const offset=-difference, impulse=speed.current+rate*offset;
      display.current=THREE.MathUtils.clamp(dest+(offset+impulse*h)*decay,0,1);
      speed.current=(speed.current-rate*impulse*h)*decay;
    }else{
      display.current=dest;speed.current=0;
    }
    const steam=page.kind==="cafe"&&dest>.82&&!book.reducedMotion;
    if(!dirty.current&&!anim&&(!steam||clock.elapsedTime-last.current<1/30))return;
    if(page.kind==="coast")onSky(display.current);
    hits.current=drawEdition(surface.ctx,draft.current,display.current,clock.elapsedTime*2,bitmap.current??undefined);

    dirty.current=false;last.current=clock.elapsedTime;surface.texture.needsUpdate=true;
  });
  function down(e:ThreeEvent<PointerEvent>){
    const n=e.nativeEvent;
    if(!e.uv||!n.isPrimary||n.button!==0||cancel.current||book.open<.99||focusOf(room,book.f)<.995)return;
    const x=e.uv.x*200,y=(1-e.uv.y)*200;
    const area=hits.current.slice().reverse().find(h=>x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h);
    if(!area)return;
    paperPointerStarts.add(n);e.stopPropagation();
    const el=n.target as HTMLElement;el.setPointerCapture(n.pointerId);
    const original=draft.current;
    const pixels=(e.camera as THREE.OrthographicCamera).zoom*1.03/200;
    let moved=false;
    let previousAngle=trackAngle(x,y);
    let lapProgress=original.progress;
    const pickedProgress=display.current;
    function move(ev:PointerEvent){
      if(ev.pointerId!==n.pointerId)return;
      const dx=(ev.clientX-n.clientX)/pixels,dy=(ev.clientY-n.clientY)/(pixels*.848);
      if(!moved&&Math.hypot(ev.clientX-n.clientX,ev.clientY-n.clientY)<4)return;
      moved=true;
      scrubbing.current=true;
      if(area!.part.startsWith("item")){
        const i=Number(area!.part.slice(4)),[a,b]=original.positions[i];
        const positions=original.positions.slice();positions[i]=[THREE.MathUtils.clamp(a+dx,28,170),THREE.MathUtils.clamp(b+dy,116,182)];
        draft.current={...original,positions};
      } else if(area!.part==="activate"){
        let vx=40,vy=0;
        if(isDive(original.kind)){
          [vx,vy]=dives[original.kind].motion;
        }else if(isStop(original.kind)){
          const from=journeyPose(stops[original.kind],0),to=journeyPose(stops[original.kind],1);
          vx=to.x-from.x;vy=to.y-from.y;
        }else if(isAtlas(original.kind)){
          [vx,vy]=atlas[original.kind].motion;
        }
        if(Math.hypot(vx,vy)<4){vx=40;vy=0;}
        const length=Math.hypot(vx,vy);
        const travel=(dx*vx+dy*vy)/(length*Math.max(length,30));
        draft.current={...original,progress:THREE.MathUtils.clamp(pickedProgress+travel,0,1)};
      } else if(area!.part==="lap"){
        const angle=trackAngle(x+dx,y+dy);
        const change=angle-previousAngle;
        const distance=Math.atan2(Math.sin(change),Math.cos(change));
        previousAngle=angle;
        lapProgress=THREE.MathUtils.clamp(lapProgress+distance/(2*Math.PI),0,1);
        draft.current={...original,progress:lapProgress>.986?1:lapProgress};
      } else if(area!.part==="branch" || area!.part==="ticket"){
        const fraction=area!.part==="ticket"?-dy/25:Math.abs(dx)/30;
        draft.current={...original,progress:THREE.MathUtils.clamp(original.progress+fraction,0,1)};
      } else if(["cup","wheel","sun","book"].includes(area!.part)){
        const delta=page.kind==="wheel"?((x<100?-dy:dy)+dx)/105:page.kind==="coast"?dy/58:page.kind==="books"?-dy/35:dx/26;
        draft.current={...original,progress:THREE.MathUtils.clamp(original.progress+delta,0,1)};
      }
      dirty.current=true;
    }
    function cleanup(){
      scrubbing.current=false;
      window.removeEventListener("pointermove",move);window.removeEventListener("pointerup",up);
      window.removeEventListener("pointercancel",abort);window.removeEventListener("blur",abort);
      el.removeEventListener("lostpointercapture",abort);cancel.current=null;
      if(el.hasPointerCapture(n.pointerId))el.releasePointerCapture(n.pointerId);
    }
    function abort(ev?:Event){
      if(ev && "pointerId" in ev && ev.pointerId!==n.pointerId)return;
      cleanup();draft.current=original;dirty.current=true;
    }
    function up(ev:PointerEvent){
      if(ev.pointerId!==n.pointerId)return;
      cleanup();
      if(!moved && area!.part==="letter"){onNote();return;}
      if(!moved && !area!.part.startsWith("item"))draft.current=nextEditionState(original,area!.part.startsWith("goods")?Number(area!.part.slice(5)):area!.part.startsWith("box")?Number(area!.part.slice(3)):undefined);
      const result=draft.current;
      if(result!==original)onCommit(result,result.progress>=.995&&original.progress<.995);
    }
    cancel.current=abort;
    window.addEventListener("pointermove",move);window.addEventListener("pointerup",up);
    window.addEventListener("pointercancel",abort);window.addEventListener("blur",abort);
    el.addEventListener("lostpointercapture",abort);
  }
  return <mesh position={[0,.515,.002]} onPointerDown={down}>
    <planeGeometry args={[1.03,1.03]}/>
    <meshBasicMaterial map={surface.texture} transparent alphaTest={.03} toneMapped={false}/>
  </mesh>;
}
