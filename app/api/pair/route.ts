import { NextRequest, NextResponse } from "next/server";
import { houses, memberCookie, member, token, digest, signIn } from "@/lib/shared-house-server";
import { parseBackup } from "@/lib/album";

export const runtime = "nodejs";
const headers = {"Cache-Control":"private, no-store"};
const reply = (data:unknown, status=200) => NextResponse.json(data,{status,headers});
export function GET(req:NextRequest) {
  const who=member(req.cookies.get(memberCookie)?.value);
  if(!who)return reply({error:"请先加入双人小屋。"},401);
  if(req.nextUrl.searchParams.get("room")!==who.id)return reply({error:"小屋已切换，请刷新页面。"},409);
  if(req.nextUrl.searchParams.get("since")===String(who.version))return reply({version:who.version,paired:!!who.paired});
  const row=houses().prepare("SELECT book,version FROM pairs WHERE id=?").get(who.id)!;
  return reply({book:JSON.parse(String(row.book)),version:row.version,paired:!!who.paired});
}
export async function POST(req:NextRequest) {
  if(req.headers.get("origin")!==req.nextUrl.origin && req.headers.get("origin")!==new URL(req.url).protocol+"//"+req.headers.get("host"))return reply({error:"请从小屋网页打开。"},403);
  if(!req.headers.get("content-type")?.startsWith("application/json"))return reply({error:"请求格式无效。"},415);
  const max=201*1024*1024;
  if(Number(req.headers.get("content-length"))>max)return reply({error:"小屋内容超过容量。"},413);
  const who=member(req.cookies.get(memberCookie)?.value);
  try{
    const reader=req.body?.getReader();if(!reader)return reply({error:"缺少请求内容。"},400);
    const chunks:Uint8Array[]=[];let size=0;
    for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>max){await reader.cancel();return reply({error:"小屋内容超过容量。"},413);}chunks.push(value);}
    const body=JSON.parse(Buffer.concat(chunks).toString("utf8"));
    const db=houses();
    if(body.action==="join"){
      if(who)return reply({error:"这个浏览器已经加入了小屋。"},409);
      if(typeof body.invite!=="string"||body.invite.length!==43)return reply({error:"邀请链接无效。"},400);
      const secret=token();
      const accepted=db.prepare("UPDATE pairs SET partner=?,invite=NULL,expires=NULL WHERE invite=? AND expires>? AND partner IS NULL").run(digest(secret),digest(body.invite),Date.now());
      if(!accepted.changes)return reply({error:"这份邀请已经用过或过期了。"},410);
      return signIn(req,secret);
    }
    if(body.action==="invite"){
      if(!who?.owner||body.room!==who.id)return reply({error:"请由创建人邀请。"},403);
      const invite=token();
      const result=db.prepare("UPDATE pairs SET invite=?,expires=? WHERE id=? AND partner IS NULL").run(digest(invite),Date.now()+86400000,who.id);
      return result.changes?reply({invite}):reply({error:"两个人已经到齐了。"},409);
    }
    if(body.action==="create" && who)return reply({error:"这个浏览器已经加入了小屋。"},409);
    if(body.action!=="create" && !(body.action==="save" && who && who.id===body.room))return reply({error:"没有这间小屋的访问权限。"},403);
    const book=JSON.stringify(body.book);
    parseBackup(book);
    if(!Array.isArray(body.book.entries)||body.book.entries.length>50000||!body.book.entries.every((e:Record<string,unknown>)=>e&&["id","room","spot","text"].every(k=>typeof e[k]==="string")&&Number.isFinite(e.createdAt)))throw Error("纸条格式不正确。");
    const offsets=body.book.offsets;
    if(offsets!==undefined && (!offsets||typeof offsets!=="object"||Array.isArray(offsets)||!Object.entries(offsets).every(([key,v])=>/^(seat8|seat9|corn|tree|bench|scarf|lamp|ticket8|ticket9|streetSign)$/.test(key)&&Array.isArray(v)&&v.length===2&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<1))))throw Error("纸艺摆件位置格式不正确。");
    if(body.action==="create"){
      const secret=token();db.prepare("INSERT INTO pairs(id,owner,book) VALUES(?,?,?)").run(token(),digest(secret),book);
      return signIn(req,secret);
    }
    const result=db.prepare("UPDATE pairs SET book=?,version=version+1 WHERE id=? AND version=?").run(book,who!.id,body.version);
    return result.changes?reply({version:body.version+1}):reply({error:"对方刚刚保存了修改，正在重新同步。"},409);
  }catch(error){return reply({error:error instanceof Error && /[\u3400-\u9fff]/.test(error.message)?error.message:"小屋内容保存失败。"},400);}
}