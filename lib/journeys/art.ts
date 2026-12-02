import { paintPanorama } from "./panorama";
import { journeyPose, paintResponse } from "./movement";
import { scenicFrieze } from "./frieze";
import { paintLandmark } from "./landmarks";
import { paintArchitecture } from "./architecture";
import { paintTrade } from "./stalls";
import { paintTerrain } from "./topography";
import { paintBanks } from "./waterside";
import { paintStreetDetail } from "./streetDetails";
import { paintMonument } from "./monuments";
import { paintCity } from "./cityPortraits";
import { paintInterior, paintSignature } from "./signatures";
import { paintObject } from "../paintObjects";
import type { Sketch } from "../sketch";
import type { Hit } from "../editionArt";
import { stops,type StopId } from "./places";
import { shapes,type Layers } from "./shapes";
import { actions } from "./actions";

const paper=["#faf1dc","#d49694","#dabb7f","#98b5a0","#a8cbd1","#aca0b8"];

const waterObjects=new Set(["boat","ferry","gondola","raft","fish","wave","reflection"]);
const interior=new Set(["books","workshop","table","teatable","gallery","stage","studio","cinema","interior","pool","court","terminal","office","station","window"]);
const greens=new Set(["garden","lotus","blossom","terrace","hill","mountain","karst","bamboo","summit","palms","meadow","avenue","cliff","boulder","dune","desert"]);
const cache=new Map<string,Path2D>();
function path(d:string){
  let result=cache.get(d);
  if(!result){result=new Path2D(d);cache.set(d,result);}
  return result;
}
function layers(ctx:CanvasRenderingContext2D,list:Layers){
  for(const [color,d] of list){
    if(color!=="line"){
      ctx.strokeStyle="#fff6e8";ctx.lineWidth=2.5;ctx.stroke(path(d));
      ctx.fillStyle=color;ctx.fill(path(d),"evenodd");
    }
    ctx.strokeStyle="#665878";ctx.lineWidth=color==="line"?.84:1;ctx.stroke(path(d));
  }
}
const plates = new Map<string, HTMLCanvasElement>();
function staticCutout(ctx:CanvasRenderingContext2D,id:StopId){
  let plate=plates.get(id);
  if(!plate){
    plate=document.createElement("canvas");
    plate.width=plate.height=600;
    const c=plate.getContext("2d")!;
    c.scale(3,3);c.lineJoin="round";c.lineCap="round";
    const stop=stops[id],art=stop[4];
    if(!paintLandmark(c,art)){
      scenicFrieze(c,stop,setting(id));
      const painted = paintMonument(c,stop) || paintStreetDetail(c,stop) || paintSignature(c,stop) || paintArchitecture(c,stop)
        || paintCity(c,stop) || paintTerrain(c,stop) || paintInterior(c,stop)
        || paintTrade(c,stop) || paintBanks(c,stop);
      if(!painted){
        c.save();c.translate(8,40);c.scale(1.64,1.64);
        layers(c,shapes[art]);
        c.restore();
      }
    }
    if(plates.size>=28)plates.delete(plates.keys().next().value!);
    plates.set(id,plate);
  }
  ctx.drawImage(plate,0,0,200,200);
}
export function drawJourney(ctx:CanvasRenderingContext2D,id:StopId,t:number):Hit[]{
  const [,,,,,activity]=stops[id],action=actions[activity];
  staticCutout(ctx,id);
  const stop=stops[id];
  if(!["eiffel","ironred","opera"].includes(stop[4]) && !["银戒体验工坊","颐和园十七孔桥","海港大桥"].includes(stop[3])){
    if(stop[4]==="stage" || (stop[4]==="studio" && stop[5]==="music")){
      paintObject(ctx,id,105,123,45);
    }else{
      paintObject(ctx,id,155,153,stop[0]==="日常约会"?26:18);
    }
  }
  const pose=journeyPose(stops[id],t);
  const {x,y}=pose;
  paintResponse(ctx,stops[id],t,pose);
  ctx.save();ctx.translate(x,y);ctx.rotate(pose.spin*Math.PI/180);
  ctx.scale(1.17*pose.sx,1.17*pose.sy);
  const paint=activity==="ring"?"line":activity==="boat"?"#d2ac86":activity==="snow"||activity==="reflection"?"line":paper[action.color];
  layers(ctx,action.paths.map((d,i)=>[i===0?paint:"line",d]));
  ctx.restore();
  return [{part:"activate",x:x-22,y:y-22,w:44,h:44}];
}

function setting(id:StopId){
  const entry=stops[id],art=entry[4];
  if(art==="opera" || art==="cable" && entry[1]==="重庆")return "water";
  if(art==="eiffel")return "park";
  if(interior.has(art))return "room";
  if(art==="ice"||art==="summit"||entry[1]==="雪国假期")return "snow";
  if(art==="dune"||art==="desert")return "sand";
  if(waterObjects.has(entry[5])||["river","coast","harbor","island","westlake","canal","lake","sails"].includes(art))return "water";
  return greens.has(art)?"park":"street";
}
export function renderJourneyBackdrop(c:CanvasRenderingContext2D,id:StopId,right:boolean){
  paintPanorama(c,id,right,setting(id));
}
export function journeyWall(id:StopId,s:Sketch,right:boolean){
  s.illustrate(c=>renderJourneyBackdrop(c,id,right));
}
export function journeyFloor(id:StopId,s:Sketch){
  const env=setting(id);
  const color={room:"#e1ceb6",sand:"#ead5ad",snow:"#e6e7df",street:"#d9d4c8",park:"#d5dfc5",water:"#c9dedc"}[env];
  s.washAll(color);
  if(env==="room"||env==="street"){
    for(let i=0;i<5;i++){s.line(0,i*.2,1,i*.2,{w:1.1});for(let j=0;j<4;j++){const x=(j+.5*(i%2))*.25;s.line(x,i*.2,x,(i+1)*.2,{w:1});}}
  }else for(let i=0;i<25;i++){const x=s.r(),y=s.r();s.stroke([[x,y],[x+.014,y+.004],[x+.032,y-.002]],{w:1,alpha:.5});}
}
