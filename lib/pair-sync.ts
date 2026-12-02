import { acceptPairBook, pairAncestor, pairSettings, snapshotForPair, type PairBook } from "./album";

export async function pairAction(body: Record<string,unknown>) {
  const res=await fetch("/api/pair",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  const result=await res.json();
  if(!res.ok)throw Error(result.error||"同步服务暂时无法连接。");
  return result;
}

type Choice = "local"|"remote";
const object=(v:unknown):v is Record<string,unknown> => !!v && typeof v==="object" && !Array.isArray(v);
function equal(a:unknown,b:unknown):boolean {
  if(a===b)return true;
  if(Array.isArray(a)&&Array.isArray(b))return a.length===b.length&&a.every((v,i)=>equal(v,b[i]));
  if(object(a)&&object(b))return Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.hasOwn(b,k)&&equal(a[k],b[k]));
  return false;
}
export class PairConflict extends Error {}
// Compare both devices to their last common revision. Arrays of photos, pages,
// scenes and notes are merged by stable identity, preserving the server's order.
function merge(base:unknown,local:unknown,remote:unknown,choice?:Choice,field=""):unknown {
  if(equal(local,base))return remote;
  if(equal(remote,base)||equal(local,remote))return local;
  if(field==="updatedAt"&&typeof local==="number"&&typeof remote==="number")return Math.max(local,remote);
  if(object(local)&&object(remote)&&(object(base)||base===undefined)){
    const before=object(base)?base:{}, out:Record<string,unknown>=Object.create(null);
    for(const k of new Set([...Object.keys(before),...Object.keys(local),...Object.keys(remote)])){
      const v=merge(before[k],local[k],remote[k],choice,k);
      if(v!==undefined)out[k]=v;
    }
    return out;
  }
  if(Array.isArray(local)&&Array.isArray(remote)&&(Array.isArray(base)||base===undefined)){
    const before:unknown[]=Array.isArray(base)?base:[];
    const rows=[...before,...local,...remote], key=field==="notes"?"slot":"id";
    if(rows.every(v=>object(v)&&v[key]!==undefined)){
      const byKey=(a:Record<string,unknown>[])=>new Map(a.map(v=>[v[key],v]));
      const l=byKey(local),r=byKey(remote),b=byKey(before as Record<string,unknown>[]);
      return [...new Set([...r.keys(),...l.keys()])].map(id=>merge(b.get(id),l.get(id),r.get(id),choice)).filter(v=>v!==undefined);
    }
  }
  if(choice)return choice==="local"?local:remote;
  throw new PairConflict("你们同时修改了同一处内容。请选择要保留的版本。");
}
export async function syncPair(room:string,choice?:Choice) {
  const {base,edits}=await pairSettings();
  const dirty=edits!==(base?.edits||0);
  const res=await fetch("/api/pair?"+new URLSearchParams({room,since:String(base?.version||0)}),{cache:"no-store"});
  const result=await res.json();
  if(!res.ok)throw Error(result.error||"同步服务暂时无法连接。");
  let version:number=result.version,book:PairBook=result.book;
  if(!book&&!dirty)return {changed:false,paired:!!result.paired};
  if(dirty){
    const local=JSON.parse(JSON.stringify(await snapshotForPair())) as PairBook;
    book=book&&base?merge(await pairAncestor(),local,book,choice) as PairBook:local;
    version=(await pairAction({action:"save",room,book,version})).version;
  }
  const changed=await acceptPairBook(book,version,edits,base?.version||0);
  return {changed,paired:!!result.paired};
}