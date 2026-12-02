import { journeyWall,journeyFloor } from "./journeys/art";
import { isDive } from "./dives/catalog";
import { diveFloor,diveWall } from "./dives/room";
import { isStop } from "./journeys/places";
import { isAtlas } from "./atlas";
import { atlasFloor,atlasWall } from "./atlas/render";
import { isNewEdition } from "./newDateEditions";
import { newFloor,newWall } from "./newEditionRooms";
import { outingFloor,outingWall } from "./outingRooms";
import type { Room } from "./rooms";
import type { Sketch, Pt } from "./sketch";
import { editions, type Edition } from "./dateEditions";

const cream="#fff1d5", honey="#dfbf9c", mint="#d1dfd3", blue="#d4e5e9", pink="#e6b6b2";
function windowPane(s:Sketch,x:number,y:number,w:number,h:number) {
  s.box(x,y,w,h,cream); s.box(x+.018,y+.018,w-.036,h-.036,blue);
  for (const f of [.33,.67]) s.line(x+w*f,y,x+w*f,y+h);
  s.line(x,y+h*.36,x+w,y+h*.36);
  s.box(x-.02,y+h,w+.04,.024,honey);
}
function boards(s:Sketch) {
  s.washAll("#ead8c2");
  for(let i=0;i<8;i++){s.line(i/8,0,i/8,1,{w:1.2});const y=i%2?.32:.64;s.line(i/8,y,(i+1)/8,y,{w:1.1});}
}
function skyline(s:Sketch,offset:number){
  for(let i=0;i<10;i++){const h=.08+(i*7+offset)%5*.034;s.box(i*.105,.78-h,.1,h,i%2?"#c6cde0":"#d1d8de",{w:1.2});s.box(i*.105+.024,.80-h,.024,.03,cream,{w:.8});}
}
function shelves(s:Sketch) {
  s.washAll("#e5d9c7");
  for(let j=0;j<3;j++){
    const y=.38+j*.23;
    for(let i=0;i<10;i++){
      const x=.06+i*.087,h=.10+((i*7+j)%4)*.022;
      s.box(x,y-h,.065,h,[pink,mint,blue,honey][(i+j)%4],{w:1.6});
      s.line(x+.008,y-h+.028,x+.056,y-h+.028,{w:1});
    }
    s.box(.035,y,.928,.023,honey);
  }
}
function coast(s:Sketch,right:boolean) {
  s.washAll("#f4d6c4");s.box(0,.57,1,.43,"#b1d4da",{w:1.3});
  for(let i=0;i<35;i++){const x=s.r(),y=.62+s.r()*.37;s.line(x,y,x+.03+s.r()*.06,y-.002,{w:1.2,alpha:.56});}
  if(right){s.shape([[.65,.57],[.79,.51],[.9,.535],[1,.46],[1,.57]],"#bbb6c6");}
  else{for(const [x,y] of [[.32,.28],[.41,.24]])s.stroke([[x-.025,y-.008],[x,y+.008],[x+.026,y-.014]],{w:2});}
}
function back(kind:Edition,s:Sketch,right:boolean) {
  if(isDive(kind))return diveWall(s,kind,right);
  if(isStop(kind))return journeyWall(kind,s,right);
  if(isAtlas(kind))return atlasWall(kind,s,right);
  if(isNewEdition(kind))return newWall(kind,s,right);
  if(outingWall(kind,s,right))return;
  if(kind==="coast"){coast(s,right);return;}
  if(kind==="wheel"){
    s.washAll("#e0e6ef");skyline(s,right?1:3);
    s.box(0,.79,1,.21,mint);
    if(right){s.box(.38,.52,.36,.29,cream);for(let i=0;i<5;i++)s.box(.36+i*.08,.50,.08,.06,i%2?cream:pink);s.text("TICKETS",.56,.66,.052,{align:"center"});}
    else {s.stroke([[.02,.24],[.24,.31],[.52,.34],[.78,.31],[1,.24]]);for(let i=0;i<8;i++)s.blob(.07+i*.12,.27+Math.sin(i*Math.PI/7)*.08,.015,.024,cream);}
    return;
  }
  if(kind==="books" && right){shelves(s);return;}
  s.washAll(kind==="moving"?"#e6e7db":right?"#e5d8d2":"#f3e5d3");
  s.box(0,.77,1,.23,kind==="cafe"?mint:"#e5d2bb");s.line(0,.80,1,.80);
  if(!right){
    windowPane(s,.115,.22,.72,.45);
    if(kind==="cafe")for(let i=0;i<8;i++)s.box(.095+i*.095,.175,.094,.09,i%2?cream:pink);
    if(kind==="books"){s.text("BOOKS",.48,.16,.071,{align:"center"});s.box(.22,.60,.10,.067,honey);s.blob(.268,.553,.074,.059,mint);}
  } else if(kind==="moving"){
    s.box(.19,.20,.4,.77,honey);s.rect(.22,.23,.34,.71);s.circle(.52,.61,.016);
    s.box(.74,.52,.072,.07,cream);s.line(.752,.55,.794,.55);
  } else {
    s.box(.14,.21,.57,.37,honey);s.box(.158,.232,.532,.328,"#cad9ce");
    s.text("Café du coin",.42,.334,.064,{align:"center"});s.line(.22,.365,.63,.365);
    s.text("Espresso   ·   Latte",.42,.45,.04,{align:"center"});
    s.box(.10,.65,.75,.033,honey);for(let i=0;i<3;i++)s.box(.22+i*.15,.58,.068,.065,cream);
  }
}
function floor(kind:Edition,s:Sketch){
  if(isDive(kind))return diveFloor(s,kind);
  if(isStop(kind))return journeyFloor(kind,s);
  if(isAtlas(kind))return atlasFloor(kind,s);
  if(isNewEdition(kind))return newFloor(kind,s);
  if(outingFloor(kind,s))return;
  if(kind==="coast"){s.washAll("#f4dfb9");for(let i=0;i<68;i++){const x=s.r(),y=s.r();s.line(x,y,x+.008,y-.004,{w:1.3,alpha:.45});}return;}
  if(kind==="cafe"){s.washAll(cream);for(let i=0;i<6;i++)for(let j=0;j<6;j++)if((i+j)%2===0)s.box(i/6,j/6,1/6,1/6,"#d8ceca",{w:.8});return;}
  if(kind==="wheel"){s.washAll("#d8dfce");s.shape([[.10,0],[.33,0],[.98,.85],[.93,1]],"#ebd9c1");return;}
  boards(s);
}
export function editionRoom(kind:Edition): Room { return {
  name:kind,mood:editions[kind].theme,
  left:(s:Sketch)=>back(kind,s,false),right:(s:Sketch)=>back(kind,s,true),floor:(s:Sketch)=>floor(kind,s),
  popups:[{at:[.68,.68] as Pt, size:1.03,draw:()=>{}}],
}; }
