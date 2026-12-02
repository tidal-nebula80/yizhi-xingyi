import type { StopId, Silhouette } from "./places";
import { stops } from "./places";
import { shapes } from "./shapes";
import { views, type View } from "./views";
import { steelBridge } from "./architecture";

type C = CanvasRenderingContext2D;
const accents:Record<View,Silhouette>={
  altar:"temple",arcade:"arcade",bakery:"stall",bamboo:"bamboo",barn:"barn",bay:"skyline",bead:"workshop",bell:"stall",bench:"workshop",bloom:"blossom",blossom:"blossom",boats:"harbor",brick:"block",brook:"river",bund:"skyline",camera:"studio",canal:"canal",carving:"facade",cave:"cave",cinema:"cinema",cliff:"cliff",clock:"clock",coast:"coast",court:"court",courtyard:"courtyard",crossing:"crossing",cypress:"garden",desert:"desert",dome:"florencedome",dune:"dune",easel:"gallery",ferry:"harbor",field:"terrace",gables:"gables",gallery:"gallery",garden:"garden",gate:"gate",glass:"workshop",gold:"temple",gorge:"mountain",granite:"summit",grotto:"cliff",gull:"harbor",harbour:"harbor",herbs:"garden",hill:"hill",ice:"ice",interior:"interior",karst:"karst",lagoon:"canal",lake:"lake",lantern:"roof",leather:"workshop",letter:"window",library:"books",lotus:"lotus",maple:"avenue",market:"market",meadow:"meadow",mill:"mill",moat:"roof",mosaic:"mosaic",office:"office",palace:"palace",palms:"palms",paris:"avenue",pastel:"block",pier:"harbor",pine:"mountain",plane:"avenue",plateau:"mountain",pond:"lotus",pool:"pool",rails:"station",ramparts:"wall",reeds:"river",reef:"boulder",river:"river",road:"avenue",roman:"columns",roof:"roof",sails:"sails",seine:"bridge",shoal:"river",skyline:"skyline",snow:"summit",stage:"stage",stars:"summit",steam:"pool",steel:"steel",steps:"steps",stilts:"stilts",stone:"arch",strait:"coast",studio:"studio",summit:"mountain",sunset:"hill",surf:"coast",table:"table",tea:"terrace",teahouse:"teatable",terminal:"terminal",thames:"skyline",tiles:"arcade",timber:"bridge",tokyo:"towers",torii:"torii",vinyl:"studio",willow:"canal",workshop:"workshop",
};
const colour=(c:C,d:string,fill:string)=>{c.fillStyle=fill;c.fill(new Path2D(d));};
const stroke=(c:C,d:string,ink:string,w=.7)=>{c.strokeStyle=ink;c.lineWidth=w;c.stroke(new Path2D(d));};
function tree(c:C,x:number,y:number,r:number,pine:boolean,leaf:string){
  stroke(c,`M${x} ${y+9}l1 -15`,"#756958",Math.max(.7,r/6));
  if(pine){
    colour(c,`M${x-r} ${y+2}l${r*.55} -7h-${r*.3}l${r*.75} -15l${r*.65} 13h-${r*.23}l${r*.63} 10Z`,leaf);
  }else{
    for(let i=0;i<5;i++){
      const a=i*2.4;
      c.beginPath();c.arc(x+Math.cos(a)*r*.42,y-4+Math.sin(a)*r*.29,r*.7,0,Math.PI*2);c.fillStyle=leaf;c.fill();
    }
  }
}

function water(c:C,night:boolean,sea:boolean){
  const g=c.createLinearGradient(0,127,0,200);
  g.addColorStop(0,night?"#8593a2":sea?"#76adb1":"#92baaa");g.addColorStop(1,night?"#64798b":sea?"#a4ced0":"#bfd2bc");
  c.fillStyle=g;c.fillRect(0,131,200,70);
  for(let i=0;i<50;i++){
    const x=(i*47)%203,y=134+(i*19)%65;
    stroke(c,`M${x} ${y}q4 .7 ${5+i%8} -.3`,i%3?"#d1e1cc":"#749a9c",.55+i%2*.25);
  }
}
function accent(c:C,art:Silhouette,x:number,y:number,w:number){
  c.save();c.translate(x,y);c.scale(w/112,w/112);c.lineJoin="round";
  for(const [color,d] of shapes[art]){
    const path=new Path2D(d);
    if(color!=="line"){c.fillStyle=color;c.fill(path,"evenodd");}
    c.strokeStyle="#697679";c.lineWidth=.68;c.stroke(path);
  }
  c.restore();
}
function parisGarden(c:C,right:boolean){
  colour(c,"M0 113Q43 95 78 111Q135 91 200 105V155H0Z","#b6bba6");
  c.fillStyle="#a6b69b";c.fillRect(0,132,200,68);
  colour(c,right?"M0 198L153 131h11L47 200Z":"M200 198L47 131H36L155 200Z","#e5cfac");
  for(let i=0;i<9;i++){
    const x=right?160-i*21:40+i*21,y=130+i*5;
    tree(c,x,y,4+i*1.35,false,i%2?"#8b9b77":"#728d76");
  }
  if(right){
    // The low wings and square pavilions of the Palais de Chaillot.
    colour(c,"M7 118v-15h20v7h37v-9h19v18Z","#d2b69a");
    for(let i=0;i<15;i++)stroke(c,`M${10+i*4.9} 113v5`,"#928878",1);
  }
}
function sydneyHarbour(c:C,right:boolean){
  colour(c,"M0 123Q41 110 75 119Q119 101 160 113Q181 106 200 111V137H0Z","#89a69a");
  water(c,false,true);
  if(right){
    c.save();c.translate(-8,37);c.scale(1.05,.71);steelBridge(c,"海港大桥");c.restore();
  } else {
    for(let i=0;i<9;i++)tree(c,i*27,127-i%3*3,8+i%4,false,i%2?"#759783":"#90ab8b");
    for(const [x,y,a] of [[36,151,1],[147,142,.6]]){
      c.save();c.translate(x,y);c.scale(a,a);
      colour(c,"M0 0L13 -21V0Z","#fdf4d7");colour(c,"M16 -16L25 -1H16Z","#e2bf91");
      colour(c,"M-2 2h30l-5 4H3Z","#776c65");c.restore();
    }
  }
}

export function paintPanorama(c:C,id:StopId,right:boolean,env:string){
  const stop=stops[id],v=views[id],art=stop[4];
  const night=["stars","lantern","cinema"].includes(v) || /夜市|夜泊|月食|夜航/.test(stop[3]);
  const indoors=env==="room";
  const warm=v==="paris"||v==="sunset"||v==="desert"||env==="sand";
  const g=c.createLinearGradient(0,0,right?50:-50,174);
  g.addColorStop(0,indoors?"#d6c3a9":night?"#58667f":warm?"#b9c9ce":"#a4c7cf");
  g.addColorStop(.72,indoors?"#f3e5cd":night?"#d2abb1":warm?"#f1d2b0":"#e6e3cb");
  g.addColorStop(1,"#e2d9c2");c.fillStyle=g;c.fillRect(0,0,200,200);
  if(art==="eiffel"){parisGarden(c,right);return;}
  if(art==="opera"){sydneyHarbour(c,right);return;}
  const seed=Array.from(id).reduce((n,ch)=>(Math.imul(n,31)+ch.charCodeAt(0))>>>0,19);
  if(indoors){
    if(right){
      c.fillStyle="#b09a80";c.fillRect(18,43,161,78);
      c.fillStyle="#ede1c8";c.fillRect(21,46,155,72);
      accent(c,accents[v],40,46,108);
    }else{
      c.fillStyle="#b19478";c.fillRect(19,31,151,96);
      c.fillStyle="#c6d9d4";c.fillRect(23,35,143,87);
      for(let i=0;i<9;i++)tree(c,28+i*17,115,8+i%4,false,i%2?"#adc3ad":"#9eb8a7");
      stroke(c,"M75 35v88m46 -88v88M24 75h143","#af957d",3);
    }
    colour(c,"M0 142h200v58H0Z","#d1b99a");stroke(c,"M0 143h200","#9e816b",2);
    return;
  }
  if(night){
    for(let i=0;i<23;i++){const x=(i*47+seed%31)%201,y=(i*13)%89+10;c.fillStyle="#f5e1b9";c.fillRect(x,y,1.3,1.3);}
  } else {
    for(let i=0;i<3;i++){const x=((seed%97)+i*73+(right?20:0))%190,y=36+i*14;
      colour(c,`M${x-13} ${y}q4 -4 9 -3q6 -9 14 -3q8 -1 12 4q-16 3 -35 2Z`,"#eef0df");}
  }
  const sea=["harbour","surf","sails","strait","coast","ferry","pier","reef","gull","bay","lagoon"].includes(v);
  const wet=sea||env==="water"||["willow","moat","pond","river","brook","lake","seine","thames","gorge"].includes(v);
  const snow=env==="snow"||v==="snow",sand=env==="sand";
  const far=sand?"#d5bb94":snow?"#bdcfcd":night?"#9396a4":"#adbfad";
  const near=sand?"#c9a981":snow?"#a7bab3":night?"#808899":"#92aa98";
  const y=seed%19;
  colour(c,`M0 121Q28 ${91+y} 57 108T107 99Q144 ${72+y} 170 99T205 92V141H0Z`,far);
  colour(c,`M0 127Q35 ${104+y/2} 74 119T138 110Q171 103 200 ${110+y/2}V144H0Z`,near);
  if(wet)water(c,night,sea);
  else {c.fillStyle=snow?"#e1e6d9":sand?"#e8caa0":env==="street"?"#d6c6b0":"#b9c9a2";c.fillRect(0,133,200,67);}
  if(right || indoors)accent(c,accents[v],10+seed%33,70,126+(seed%19));
  else if(env==="street" && ["法国","意大利","英国","荷兰","葡萄牙","捷克","西班牙","奥地利"].includes(stop[7]))accent(c,stop[1]==="阿姆斯特丹"?"gables":"arcade",15,85,125);
  else if(env==="street" && /市|京|沪|上海|香港|深圳|武汉|重庆|广州/.test(stop[1]))accent(c,"skyline",14,85,136);
  else if(!sand && !sea)for(let i=0;i<8;i++)tree(c,i*29-5,132+(i%3)*1.7,4+(seed+i*3)%8,snow||v==="pine",v==="blossom"?"#d3a6a4":v==="maple"?"#b99070":"#89a48e");
  if(!wet && !snow && !sand){
    colour(c,right?"M5 200l83 -65h9l-51 65Z":"M136 200l-40 -65h8l75 65Z",env==="street"?"#e6d9bd":"#dbcfac");
  }
}
