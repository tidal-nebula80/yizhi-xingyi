import type { Hit } from "../editionArt";
import { paintObject } from "../paintObjects";
import { cut, line, oval } from "../journeys/engraving";
import type { Sketch } from "../sketch";
import { atlas, type AtlasKind } from "./index";
import type { AtlasScene,Paint,Setting } from "./types";

const colors:Record<Exclude<Paint,"line">,string>={
  wood:"#c6a184",cream:"#fff1d7",peach:"#e9bca3",ink:"#655b72",gold:"#e2bc7d",blue:"#adcccf",
  rose:"#dba0a7",leaf:"#a8bda1",coral:"#d58e78",plum:"#b09ab8",metal:"#b8bfc2"
};
const pathCache=new Map<string,Path2D>();
function paint(ctx:CanvasRenderingContext2D,layers:AtlasScene["still"]){
  for(const [paint,d] of layers){
    let path=pathCache.get(d);
    if(!path){path=new Path2D(d);pathCache.set(d,path);}
    if(paint!=="line"){
      ctx.lineWidth=2;ctx.strokeStyle="#fff6e9";ctx.stroke(path);
      ctx.fillStyle=colors[paint];ctx.fill(path,"evenodd");
    }
    ctx.strokeStyle="#61537e";ctx.lineWidth=paint==="line"?.78:.9;ctx.stroke(path);
  }
}
export function drawAtlas(ctx:CanvasRenderingContext2D,kind:AtlasKind,t:number):Hit[]{
  const scene:AtlasScene=atlas[kind];
  const [dx,dy,angle,cx=56,cy=44]=scene.motion;
  ctx.save();
  if(scene.group==="街头小吃" || scene.group==="风味小店" || scene.group==="便利店与热锅"){
    cut(ctx,"M13 146l37 -17 132 3 -24 18 -123 6Z","#ceb393");
    line(ctx,"M21 147l133 3 23 -13","#a78b72",1);
    for(let i=0;i<4;i++)line(ctx,`M${28+i*28} ${147-i*.45}l12 -2`,"#b19577",.7);
    if(scene.group==="便利店与热锅" && kind!=="familyMart" && kind!=="sevenEleven"){
      oval(ctx,151,143,14,3.8,"#e4d2ac");
      line(ctx,"M140 146l25 -12m-23 14l25 -12","#97735b",1.2);
    }
  }
  paintObject(ctx,kind,158,147,26);
  ctx.translate(13,38);ctx.scale(1.48,1.48);
  paint(ctx,scene.still);
  ctx.translate(cx+dx*t,cy+dy*t);ctx.rotate(angle*Math.PI/180*t);ctx.translate(-cx,-cy);
  paint(ctx,scene.moving);ctx.restore();
  return [{part:"activate",x:18,y:43,w:158,h:119}];
}
const ground:Record<Setting,string>={
  counter:"#d8bd97",awning:"#e0ccba",window:"#d6c6b4",tile:"#ded7c7",sea:"#c0d9d6",bamboo:"#d2d2b4",meadow:"#cdd6ac",seven:"#e0ddd0",family:"#d3dcd6",spicy:"#ddbeb0",brick:"#dcc6b7",stone:"#d6d3c8",sky:"#cbd7d8",mountain:"#c6cfbd",snow:"#e8e9e4",night:"#c5c1cf",workshop:"#d9c2a4",stage:"#c7b9c7"
};
function storeWall(s:Sketch,seven:boolean,right:boolean){
  s.washAll("#f3e9d9");
  const leaf=seven?"#739d78":"#6ab189", stripe=seven?"#cf8062":"#739ebf";
  s.box(0,.10,1,.17,"#fbf2dd");s.box(0,.10,1,.024,leaf);s.box(0,.238,1,.028,stripe);
  if(seven)s.box(0,.209,1,.016,"#e7ac70");
  s.text(seven?"7-ELEVEN":"FamilyMart",.5,.174,.068);
  if(right){
    for(let j=0;j<3;j++){const y=.44+j*.155;for(let i=0;i<7;i++){
      const x=.095+i*.122,h=.064+(i%3)*.018;
      s.box(x,y-h,.076,h,[leaf,stripe,"#e9c6a1","#b8c7cd"][(i+j)%4]);
      s.box(x+.012,y-h*.65,.051,.019,"#f9eddb");
    }s.box(.07,y,.88,.022,"#c3b9a7");}
  }else{
    s.box(.13,.31,.72,.46,"#bcd5d7");s.line(.50,.31,.50,.77);s.line(.13,.62,.85,.62);
    s.box(.09,.78,.82,.038,"#c4a68c");
    if(!seven){for(const x of [.26,.64]){s.box(x,.69,.05,.072,"#efe5d1");s.line(x+.03,.69,x+.04,.65);}}
    else{s.box(.19,.40,.22,.18,"#f2dcb1");s.text("おでん",.30,.49,.047);}
  }
}
export function atlasWall(kind:AtlasKind,s:Sketch,right:boolean){
  const scene=atlas[kind], style=scene.setting;
  if(style==="seven"||style==="family"){storeWall(s,style==="seven",right);return;}
  if(["sea","sky","mountain","meadow","snow","night","bamboo"].includes(style)){
    const night=style==="night";s.washAll(night?"#c4bed3":"#d8e6e7");
    s.blob(right?.74:.24,.22,.067,.067,night?"#f4dfc3":"#f2e0bf");
    s.shape([[0,.64],[.18,right?.52:.39],[.38,.58],[.59,right?.33:.49],[.77,.51],[1,.41],[1,1],[0,1]],style==="snow"?"#dce2de":"#c0ceb9");
    s.shape([[0,.78],[.3,.64],[.52,.76],[.80,.58],[1,.67],[1,1],[0,1]],ground[style]);
    if(style==="sea"){s.box(0,.71,1,.29,ground.sea);for(let i=0;i<11;i++){const x=s.r(),y=.75+s.r()*.21;s.line(x,y,x+.08,y-.005,{w:1});}}
    if(style==="night")for(let i=0;i<15;i++)s.blob(s.r(),s.r()*.43,.007,.007,"#ffebcb");
    if(style==="bamboo"||style==="meadow")for(let i=0;i<5;i++){const x=.08+i*.21;s.line(x,.77,x+.025,.51,{w:2});s.blob(x+.045,.57,.04,.026,"#a3b994");}
    return;
  }
  s.washAll(style==="stage"?"#d2c3cf":style==="spicy"?"#e7c7b6":"#eee1cf");
  if(right){
    s.box(.14,.21,.72,.43,"#c9ab87");s.box(.165,.234,.67,.378,style==="stage"?"#d9c4be":"#ede4cc");
    s.text(scene.name,.5,.39,scene.name.length>7?.054:.067);s.line(.26,.46,.74,.46);
    for(let i=0;i<3;i++)s.line(.36,.5+i*.027,.64-i*.04,.5+i*.027,{w:1});
  }else if(style==="workshop"){
    for(let j=0;j<2;j++){const y=.44+j*.26;s.box(.07,y,.86,.028,"#c3a182");for(let i=0;i<6;i++){const x=.12+i*.138;s.box(x,y-.084-i%2*.045,.084,.08+i%2*.045,["#c0cbbc","#dab5ae","#d8cda8"][i%3]);}}
  }else if(style==="spicy"||style==="stage"){
    for(let i=0;i<3;i++){const x=.19+i*.30;s.line(x,0,x,.24);s.blob(x,.34,.072,.105,style==="spicy"?"#ca8278":"#deb891");s.line(x-.055,.30,x+.055,.30);s.line(x,.44,x,.50);}
  }else{
    s.box(.11,.19,.78,.50,"#c8d9d8");s.line(.49,.19,.49,.69);s.line(.11,.43,.89,.43);s.box(.08,.69,.84,.031,"#cfb290");
    if(style==="awning")for(let i=0;i<7;i++)s.box(.07+i*.123,.14,.121,.12,i%2?"#f5e8d0":"#cba19a");
  }
  s.box(0,.83,1,.17,ground[style]);
}
export function atlasFloor(kind:AtlasKind,s:Sketch){
  const style=atlas[kind].setting;s.washAll(ground[style]);
  if(["bamboo","sea","sky","mountain","meadow","night","snow"].includes(style)){
    for(let i=0;i<38;i++){const x=s.r(),y=s.r();s.stroke([[x,y],[x+.012,y-.008],[x+.023,y-.004]],{w:1,alpha:.55});}
  }else for(let i=0;i<6;i++){s.line(0,i/6,1,i/6,{w:1});for(let j=0;j<5;j++){const x=(j+(i%2)*.5)/5;s.line(x,i/6,x,(i+1)/6,{w:1});}}
}
