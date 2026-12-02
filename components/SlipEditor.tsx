"use client";
import { useState } from "react";
import { AlbumDialog } from "./Album";
import type { SlipText } from "@/lib/world";

export default function SlipEditor({custom,defaults,save,close}:{
  custom:SlipText; defaults:Required<SlipText>; save:(value:SlipText)=>Promise<void>; close:()=>void;
}){
  const [draft,setDraft]=useState(custom);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const labels={name:"场景名",title:"大标题",subtitle:"下面的小字"};
  return <AlbumDialog title="编辑纸签文字" eyebrow="" onClose={close} wide={false}>
    <form className="edition-note" onSubmit={async e=>{
      e.preventDefault();setBusy(true);
      try{await save(draft);close();}catch{setError("文字还没保存，请重试。");setBusy(false);}
    }}>
      <p className="album-help">留空的地方会显示默认文字。</p>
      {(["name","title","subtitle"] as const).map(k=><label key={k}>{labels[k]}<input value={draft[k]??""} placeholder={defaults[k]} maxLength={{name:40,title:80,subtitle:180}[k]} onChange={e=>setDraft({...draft,[k]:e.target.value})}/></label>)}
      {error&&<p role="alert">{error}</p>}
      <div className="album-actions"><button className="album-text-button" type="button" onClick={()=>setDraft({})}>恢复默认</button><button className="album-button" disabled={busy}>保存纸签</button></div>
    </form>
  </AlbumDialog>;
}
