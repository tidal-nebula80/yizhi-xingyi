import { randomInt, timingSafeEqual } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { digest, houses, member, memberCookie, signIn, token } from "@/lib/shared-house-server";

export const runtime = "nodejs";
const minute = 60_000;
const reply = (data: object, status = 200) => NextResponse.json(data, {status, headers: {"Cache-Control":"no-store"}});
const fail = (message: string, status = 400) => reply({error: message}, status);
type CodeRow = {id:string; email:string; purpose:string; room:string|null; slot:number|null; proof:string; issued:number; attempts:number; used:number};

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (origin !== req.nextUrl.origin && origin !== req.nextUrl.protocol + "//" + req.headers.get("host")) return fail("请从小屋网页打开。",403);
  if (!req.headers.get("content-type")?.startsWith("application/json") || Number(req.headers.get("content-length")) > 2048) return fail("请求格式无效。");
  const body = await req.json().catch(()=>null);
  const purpose = body?.purpose;
  if (purpose !== "login" && purpose !== "bind") return fail("操作无效。");
  const who = member(req.cookies.get(memberCookie)?.value);
  if (purpose === "bind" && (!who || who.id !== body.room)) return fail("请先打开自己的双人小屋。",403);
  if (purpose === "login" && who) return fail("这个浏览器已经登录了小屋。",409);
  const db = houses(), now = Date.now();
  const slot = who ? (who.owner ? 0 : 1) : null;
  if (body.action === "request") {
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (email.length > 254 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) return fail("请填写完整的邮箱地址。");
    const local = process.env.NODE_ENV === "development" && ["localhost","127.0.0.1","[::1]"].includes(new URL(origin!).hostname) && email.endsWith(".test");
    if (!local && (!process.env.RESEND_API_KEY || !process.env.UNFOLD_MAIL_FROM)) return fail("真实邮箱发信服务尚未配置。",503);
    db.prepare("DELETE FROM pair_codes WHERE issued<?").run(now-60*minute);
    const rate = db.prepare("SELECT count(*) AS count,max(issued) AS last FROM pair_codes WHERE email=? AND purpose=?").get(email,purpose)!;
    if (Number(rate.count)>=6 || Number(rate.last)>now-minute) return fail("发送太频繁，请稍后再试。",429);
    const account = db.prepare("SELECT room,slot FROM pair_emails WHERE email=?").get(email);
    if (purpose==="bind" && db.prepare("SELECT 1 FROM pair_emails WHERE room=? AND slot=?").get(who!.id,slot)) return fail("当前成员已经绑定了邮箱。",409);
    const code = String(randomInt(0,1000000)).padStart(6,"0"), id = token();
    // Unknown login addresses and occupied binding addresses get the same response.
    const deliver = purpose==="login" ? !!account : !account;
    db.prepare("INSERT INTO pair_codes(id,email,purpose,room,slot,proof,issued,used) VALUES(?,?,?,?,?,?,?,?)")
      .run(id,email,purpose,who?.id??account?.room??null,slot??account?.slot??null,digest(id+code),now,deliver?0:1);
    if (deliver) {
      try {
        if(local){
          const dir = path.join(process.env.UNFOLD_PAIR_DIR || path.join(process.cwd(),".house-data"),"test-mail");
          await mkdir(dir,{recursive:true});
          await writeFile(path.join(dir,id+".txt"),email+"\n"+code+"\n",{mode:0o600});
        } else {
          const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+process.env.RESEND_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({from:process.env.UNFOLD_MAIL_FROM,to:[email],subject:"一纸星意 · "+(purpose==="bind"?"绑定邮箱":"登录小屋"),text:"你的验证码是 "+code+"，10 分钟内有效。"}),signal:AbortSignal.timeout(10000)});
          if(!response.ok)throw Error("mail");
        }
      } catch {
        db.prepare("DELETE FROM pair_codes WHERE id=?").run(id);
        return fail("邮件发送失败，请稍后重试。",503);
      }
    }
    return reply({id,local});
  }
  if(body.action!=="verify" || typeof body.id!=="string" || !/^[\w-]{43}$/.test(body.id) || typeof body.code!=="string" || !/^\d{6}$/.test(body.code))return fail("请输入六位验证码。");
  db.exec("BEGIN IMMEDIATE");
  try{
    const row=db.prepare("SELECT * FROM pair_codes WHERE id=?").get(body.id) as CodeRow|undefined;
    if(!row || row.used || row.issued<now-10*minute || row.attempts>=5 || row.purpose!==purpose || (who && (row.room!==who.id || row.slot!==slot))){
      db.exec("ROLLBACK");return fail("验证码无效或已过期。");
    }
    if(!timingSafeEqual(Buffer.from(row.proof),Buffer.from(digest(row.id+body.code)))){
      db.prepare("UPDATE pair_codes SET attempts=attempts+1 WHERE id=?").run(row.id);
      db.exec("COMMIT");return fail("验证码不正确。");
    }
    db.prepare("UPDATE pair_codes SET used=1 WHERE email=? AND purpose=?").run(row.email,purpose);
    if(purpose==="bind"){
      db.prepare("INSERT INTO pair_emails(email,room,slot) VALUES(?,?,?)").run(row.email,who!.id,slot);
      db.exec("COMMIT");return reply({email:row.email});
    }
    const account=db.prepare("SELECT room,slot FROM pair_emails WHERE email=?").get(row.email);
    if(!account || row.room!==account.room || row.slot!==account.slot){db.exec("ROLLBACK");return fail("邮箱身份已变更，请重新登录。",409);}
    const secret=token();
    db.prepare("DELETE FROM pair_sessions WHERE expires<=?").run(now);
    db.prepare("INSERT INTO pair_sessions(hash,room,slot,expires) VALUES(?,?,?,?)").run(digest(secret),row.room,row.slot,now+365*86400000);
    db.exec("COMMIT");return signIn(req,secret);
  }catch{
    db.exec("ROLLBACK");return fail("绑定或登录未完成，请重新申请验证码。",409);
  }
}
