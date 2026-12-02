"use client";
import { useState, type FormEvent } from "react";

export default function PairEmail({room,initialEmail}:{room:string;initialEmail:string}) {
  const [expanded,setExpanded]=useState(false);
  const bound=initialEmail;
  const [email,setEmail]=useState(""),[code,setCode]=useState("");
  const [challenge,setChallenge]=useState(""),[busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const title=room?"绑定我的邮箱":"邮箱登录";
  async function submit(event:FormEvent) {
    event.preventDefault();
    if(busy)return;
    setBusy(true);setMessage("");
    try{
      const res=await fetch("/api/pair/email",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({purpose:room?"bind":"login",action:challenge?"verify":"request",room,email,id:challenge,code})});
      const result=await res.json();
      if(!res.ok)throw Error(result.error||"请稍后重试。");
      if(!challenge){
        setChallenge(result.id);
        setMessage(result.local?"本机测试邮件保存在 .house-data/test-mail 文件夹。":"请查收邮箱中的六位验证码，10 分钟内有效。");

      }else{
        history.replaceState(null,"",location.pathname+location.search+"#pair");location.reload();
      }
    }catch(error){setMessage(error instanceof Error?error.message:"连接失败，请重试。");}
    finally{setBusy(false);}
  }
  if(bound)return <p>我的登录邮箱 · {bound}</p>;
  if(!expanded)return <button type="button" className="album-text-button" onClick={()=>setExpanded(true)}>{title} ↗</button>;
  return <form className="memory-fields" onSubmit={submit}>
    <label>{title}<input type="email" autoComplete="email" placeholder="你的邮箱地址" required maxLength={254} value={email} readOnly={!!challenge} onChange={e=>setEmail(e.target.value)}/></label>
    {challenge&&<label>邮箱验证码<input autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={e=>setCode(e.target.value)}/></label>}
    {message&&<p role="status">{message}</p>}
    <div className="album-actions"><button type="submit" className="album-button" disabled={busy}>{busy?"处理中…":challenge?(room?"确认绑定":"登录小屋"):"获取验证码"}</button>
    {challenge&&<button type="button" className="album-text-button" disabled={busy} onClick={()=>{setChallenge("");setCode("");setMessage("");}}>重新获取</button>}</div>
  </form>;
}