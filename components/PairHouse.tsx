"use client";
import { useEffect, useRef, useState } from "react";
import PairEmail from "./PairEmail";
import Experience from "./Experience";
import { AlbumDialog } from "./Album";
import { snapshotForPair, pairSettings } from "@/lib/album";
import { PairConflict, pairAction, syncPair } from "@/lib/pair-sync";

export default function PairHouse({room,owner,storageOwner,boundEmail}:{room:string;owner:boolean;storageOwner:string|null;boundEmail:string}) {
  const [ready,setReady]=useState(!room),[open,setOpen]=useState(false);
  const [invitation,setInvitation]=useState(""),[link,setLink]=useState("");
  const [status,setStatus]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
  const [paired,setPaired]=useState(false),[conflict,setConflict]=useState(false);
  const running=useRef(false),resolve=useRef<"local"|"remote"|undefined>(undefined);
  useEffect(()=>{
    const invite=new URLSearchParams(location.hash.slice(1)).get("invite");
    if(invite){setInvitation(invite);setOpen(true);}
    if(location.hash==="#pair"){setOpen(true);history.replaceState(null,"",location.pathname+location.search);}
  },[]);
  useEffect(()=>{
    if(!room)return;
    let alive=true;
    const poll=async()=>{
      if(running.current || document.hidden)return;
      running.current=true;
      try {
        const result=await syncPair(room,resolve.current);
        if(!alive)return;
        resolve.current=undefined;setConflict(false);setPaired(result.paired);if(result.paired)setLink("");
        setReady(true);setStatus("已同步");
        if(result.changed)window.dispatchEvent(new Event("pair-refresh"));
      }catch(e){
        if(!alive)return;
        const conflicting=e instanceof PairConflict;
        setConflict(conflicting);
        setStatus(conflicting?e.message:"同步暂未完成，会自动重试");
        if((await pairSettings()).base && alive)setReady(true);
      }finally{running.current=false;}
    };
    void poll();
    const timer=setInterval(poll,2500);
    const edited=()=>{setStatus("正在同步…");void poll();};
    window.addEventListener("pair-edit",edited);window.addEventListener("online",poll);
    window.addEventListener("focus",poll);document.addEventListener("visibilitychange",poll);
    return ()=>{alive=false;clearInterval(timer);window.removeEventListener("pair-edit",edited);window.removeEventListener("online",poll);window.removeEventListener("focus",poll);document.removeEventListener("visibilitychange",poll);};
  },[room]);
  async function action(kind:"create"|"join"|"invite"){
    if(busy)return;
    setBusy(true);setError("");
    try{
      if(kind==="invite"){
        const {invite}=await pairAction({action:kind,room});
        const url=new URL(location.pathname,location.origin);url.hash=new URLSearchParams({invite}).toString();setLink(url.href);
      }else{
        if(kind==="join")await pairAction({action:kind,invite:invitation});
        else await pairAction({action:kind,book:await snapshotForPair(true)});
        history.replaceState(null,"",location.pathname+location.search+"#pair");location.reload();
      }
    }catch(e){setError(e instanceof Error?e.message:"操作没有完成，请重试。");}
    finally{setBusy(false);}
  }
  const account=room?"pair-"+room:storageOwner;
  return <div data-house-account={account||""} data-pair-room={room||undefined} data-pair-slot={room?(owner?"0":"1"):undefined}>
    {ready?<Experience storageOwner={account} pairStatus={room?status:undefined} onPair={()=>{setError("");setOpen(true);}}/>:
      <div className="album-help" role="status">{status||"正在打开双人小屋…"}</div>}
    {open&&<AlbumDialog title="双人小屋" eyebrow="OUR SHARED HOME" wide={false} onClose={()=>{if(!busy)setOpen(false);}}>
      <div className="memory-fields" style={{padding:"16px 22px 24px"}}>
        {!room&&<><p>{invitation?"对方邀请你一起住进这间小屋。加入后，你们都可以添加照片、布置场景和回信。":"把这本书里的照片、信、纸条和场景放进双人小屋，再邀请对方一起写。回收站里的回忆会留在本机。"}</p>
          <button className="album-button" disabled={busy} onClick={()=>action(invitation?"join":"create")}>{busy?"正在打开…":invitation?"接受邀请":"用这本书创建双人小屋"}</button></>}
        {room&&<><p>{paired?"你们已经住进同一本书。":owner?"小屋已准备好。生成一次性链接，发给对方。":"你已加入这间小屋。"}</p>
          <p role="status">{status}</p>
          {conflict&&<div className="album-actions">{(["local","remote"] as const).map(k=><button className="album-button secondary" key={k} onClick={()=>{resolve.current=k;window.dispatchEvent(new Event("pair-edit"));}}>{k==="local"?"冲突处保留我的":"冲突处保留对方的"}</button>)}</div>}
          {owner&&!paired&&<><button className="album-button" disabled={busy} onClick={()=>action("invite")}>{link?"重新生成邀请链接":"生成邀请链接"}</button>
            {link&&<><label>邀请链接（24 小时内有效）<input aria-label="邀请链接" value={link} readOnly onFocus={e=>e.target.select()}/></label><button className="album-text-button" onClick={async()=>{try{await navigator.clipboard.writeText(link);setError("邀请链接已复制。");}catch{setError("可长按上方链接复制。");}}}>复制邀请链接</button></>}</>}
        </>}
        <PairEmail room={room} initialEmail={boundEmail}/>
        {error&&<p role="status">{error}</p>}
      </div></AlbumDialog>}
  </div>;
}