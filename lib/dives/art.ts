import type { Hit } from "../editionArt";
import { paperPen, type PaperPen } from "../paperPen";
import type { DiveId } from "./catalog";
import { crag, diver, fish, gold, ivory, jade, kelp, lamp, limestone, reef, rose, sand, shadow, slate } from "./pieces";

type Center = [number,number];
type Painter = (p:PaperPen,t:number)=>Center;

const scenes: Record<DiveId,Painter> = {
  "dive-wuzhizhou"(p,t) {
    crag(p,17,175,160,40,limestone);
    reef(p,52,153,1.9);reef(p,117,131,1.45,"#dea969");reef(p,159,167,1.25,"#b397ab");
    for(let i=0;i<14;i++){const x=57+i*3;p.line(`M${x} 166q-8 -9 ${4*Math.cos(i)} ${-17-i%4*3}`,3.3,jade);}
    const x=75+48*t,y=132-8*t;
    for(const [a,b,k] of [[x,y,1],[x-17,y+14,.6]]){
      fish(p,a,b,15*k,0,rose);
      p.line(`M${a+4*k} ${b-3*k}q${-3*k} ${3*k} 0 ${6*k} M${a-4*k} ${b-2*k}v${4*k}`,2*k,ivory);
    }
    return [x,y];
  },
  "dive-shilang"(p,t) {
    crag(p,45,177,106,28,limestone);reef(p,39,164,.75);reef(p,161,154,.56,jade);
    p.path("M91 145q-18 17-28 1-7-13 6-16 9-2 8 6-6-4-7 1-1 7 9 6 13-4 9-21-19-20-10-44l13-16-2-9 10 5 7-11 5 12q14 0 19 14l15 7-4 9-21-5q-15 5-15 15 15 26-4 46Z",gold);
    p.line("M93 70q-16 19-11 38 M90 114l10 4m-9 2l10 4m-11 2l10 4",1.3);
    p.oval(117,72,2,2,shadow);p.rect(85,101,28,4,shadow);
    const y=147-42*t;
    p.at(100,y,()=>{p.path(`M-12 -2l23-1v${13-12*t}l-23 1Z`,ivory);p.line("M-9 0l8 3 8-4",.7);});
    return [100,y];
  },
  "dive-vase"(p,t) {
    p.path("M16 87q13-9 34-13l9-13-2-12-17-1-12-9 4-9 14-7 26 1 17 10-2 9-17 8-2 15 4 9 14 8Z",limestone);
    p.line("M32 36l19 5 22-4 M58 50l8-5 M54 76l9-7",1);
    p.line("M15 83q20-4 40-1t46-1",2,jade);reef(p,142,167,1.2);crag(p,29,174,90,23);
    const x=76+42*t,y=128-42*t;
    p.at(x,y,()=>{p.path("M0-5q8-16 26-16-4 12-18 21l-7 3Z",jade);p.path("M-12 3q-10 15-24 13l12-15Z",jade);
      p.oval(17,-4,8,5,jade);p.oval(-1,0,19,10,"#99a879");p.line("M-16 0l8-7 10 2 7 7-7 6-11-2Z M2-5l8-3 M-9 6l-3 3");p.oval(21,-5,.9,.9,shadow);});
    return [x,y];
  },
  "dive-liberty"(p,t) {
    p.path("M19 150l31-31 45 4 74-44 12 3-13 54-57 26-68 5Z","#a37069");
    p.path("M24 147l30-23 44 3 71-45-24 29-40 29-49 10Z",shadow);
    for(let i=0;i<7;i++){const x=47+i*16,y=148-i*4;
      p.path(`M${x} ${y}q-10 -15 -10 -32l4 -2q0 17 12 28Z`,rose);
      p.line(`M${x+4} ${y+6}l7 -2`,1.6,sand);}
    p.line("M121 120l-8-56 4-1 10 55 M115 78L79 125 M117 81l38 12",2,shadow);
    p.oval(148,130,4,3,shadow);p.oval(158,125,4,3,shadow);
    reef(p,39,161,.5);reef(p,153,140,.55);lamp(p,54+64*t,118,-.27+.38*t);
    return [54+64*t,118];
  },
  "dive-bluehole"(p,t) {
    p.path("M23 92q58-53 145-18l9 23-25 46-19 18-56 10-34-21Z",limestone);
    p.path("M43 91q51-39 109-13l-21 25-11 43-34 10-24-28Z","#355971");
    for(const [x,y,h] of [[54,89,29],[69,82,42],[86,78,27],[124,78,22],[143,81,18]]){
      p.path(`M${x} ${y}l9 -3 -4 ${h}Z`,sand);
    }
    p.path("M21 91C34 55 133 40 170 69q15 11 2 23-19 19-40 23l7-10q40-20 18-31-45-19-97 6-18 9-9 19l11 9-12 2q-26-5-29-19Z",jade);
    p.line("M29 87q24-29 91-30 M43 92q13-18 54-25",1.6,ivory);
    p.line(`M102 63v${24+51*t}`,1.4,ivory);lamp(p,102,88+51*t,.3);
    return [102,88+51*t];
  },
  "dive-lobos"(p,t) {
    crag(p,20,174,156,23,slate);
    kelp(p,51,160,102,-9,"#a4aa73");kelp(p,126,150,119,15,"#9ea979");
    fish(p,102,113,12,-.15,rose);
    kelp(p,88,168,113,7+50*t,"#9caa60");kelp(p,151,164,76,8+14*t,jade);
    return [90+50*t,96];
  },
  "dive-sipadan"(p,t) {
    crag(p,18,171,61,87);reef(p,48,116,.55,rose);
    for(let i=0;i<38;i++){
      const a=i/19*Math.PI*2+t*1.3,ring=i<19?1:.76;
      const x=110+ring*56*Math.cos(a),y=100+ring*35*Math.sin(a)-10*Math.cos(a);
      fish(p,x,y,6.6,Math.atan2(35*Math.cos(a)+10*Math.sin(a),-56*Math.sin(a)),i%3?ivory:"#adc8d2");
    }
    return [111,100];
  },
  "dive-manta"(p,t) {
    crag(p,37,173,120,51,jade);reef(p,58,151,.55);reef(p,147,157,.68,"#c49aba");
    const x=126-54*t,y=98-9*t,wave=Math.sin(Math.PI*t)*10;
    p.at(x,y,()=>{p.line("M11 4q28 10 46 2",2,shadow);
      p.path(`M-17 0Q-7 -15 12 ${-43+wave}Q10 -17 22 -6L11 2Q18 15 27 ${35-wave}Q4 27 -12 10l-10 1 3-7-5-2 4-8Z`,shadow);
      p.line("M-14 3q14 0 28-14 M-9 7l19 9",1.6,ivory);});
    fish(p,x+2,y+15,4,.2,gold);return [x,y];
  },
  "dive-silfra"(p,t) {
    p.path("M14 167l5-90 21-33 42 13 9 16-21 30 3 33-27 35Z",slate);
    p.path("M129 175l-15-41 19-24-9-24 23-43 31-4 7 125Z","#90a69a");
    p.line("M19 84l29 10 32-30 M48 94l-7 27 26 12 M23 137l20-13 M131 101l28-16 17-35 M123 135l37-14 17 8 M158 85l2 36",1.4);
    diver(p,97+8*t,136-49*t);return [97+8*t,136-49*t];
  },
  "dive-dosojos"(p,t) {
    p.path("M15 158l2-81 17-29 28-12 76 1 30 14 15 33-3 76-13-4-4-48-20-31-25-3-15 12-14-1-12-16-22 8-16 25-6 55Z",limestone);
    for(const [x,y,h] of [[39,73,30],[54,59,25],[80,55,36],[94,57,20],[119,53,24],[144,62,34],[154,73,22]]){
      p.path(`M${x} ${y}l10 1 -6 ${h}Z`,sand);}
    p.path("M29 161l18-20 7-26 8 27 9 6 7-19 6 24 11 6Z",limestone);
    lamp(p,61+55*t,133,-.86+.56*t);return [61+55*t,133];
  },
  "dive-yonaguni"(p,t) {
    for(let i=0;i<4;i++){const x=19+i*21,y=154-i*20,w=145-i*24;
      p.path(`M${x} ${y}l29 -20 ${w-28} -4 -24 22Z`,i%2?"#acc0a9":"#c7c7aa");
      p.path(`M${x} ${y}l${w-23} -2 24 -22 -2 14 -23 23 -${w-25} 2Z`,slate);
      p.line(`M${x+34} ${y-8}l14 -9 12 -1 M${x+54} ${y+1}l-2 9`,.9);}
    diver(p,75+48*t,105-33*t);return [75+48*t,105-33*t];
  },
  "dive-codhole"(p,t) {
    for(const [x,y,w] of [[49,147,27],[119,152,34],[157,134,19]]){
      p.path(`M${x-4} 171l1 -${171-y} 8 -2 4 ${171-y}Z`,limestone);
      p.oval(x,y,w,7,rose);
      for(let j=-2;j<3;j++)p.line(`M${x+j*6} ${y+3}l-6 -5m7 4 3 -5`,.65,ivory);}
    const x=132-52*t,y=101+2*t;
    p.at(x,y,()=>{p.path("M-38 1q0-13 20-16l5-7 5 5 5-5 5 5q11 1 21 9l13-6-2 12 2 10-15-4q-12 10-27 9l-8 7-4-9q-13-1-18-8l5-3Z","#cbbb91");
      for(const [a,b,k] of [[-18,-7,4],[-5,4,5],[5,-7,4],[12,4,3],[-16,9,3],[22,-1,2]])p.oval(a,b,k,k*.65,"#8b7967");
      p.oval(-26,-6,2,2,shadow);p.line("M-34 4l9 2 M-18-2q3 6-1 11",1.2);});
    return [x,y];
  },
  "dive-moalboal"(p,t) {
    crag(p,17,173,60,74,slate);reef(p,43,139,.78,jade);
    for(let row=0;row<7;row++)for(let col=0;col<10;col++){
      const x=44+col*12+4*Math.sin(row+col),gap=(row<3?-1:1)*t*19*Math.sin(Math.PI*col/10);
      const y=57+row*8+col*2.7+Math.sin(col*.66+row*.27)*11+gap;
      fish(p,x,y,4.7,.18+.38*Math.cos(col*.66+row*.27),row%3?"#b8ced1":ivory);
    }
    return [107,101];
  },
  "dive-darwin"(p,t) {
    crag(p,23,170,54,30,shadow);crag(p,66,167,86,33,slate);crag(p,135,166,43,50,shadow);
    for(const [a,b,s] of [[100,61,.64],[156,82,.58],[137,112,1]]){
      const x=a-58*t*s,y=b-12*t*s;
      p.at(x,y,()=>{const pts=[[-25,-3],[-26,-10],[-21,-11],[-18,-5],[-5,-4],[4,-17],[6,-4],[21,-2],[32,-9],[28,0],[34,6],[20,3],[5,4],[-1,14],[-7,4],[-19,3],[-21,9],[-26,8]];
        p.path("M"+pts.map(([u,v])=>[u*s,v*s].join(" ")).join(" L")+"Z",slate);p.line(`M${-16*s} 0l${35*s} 0`,.8,ivory);});
    }
    return [137-58*t,112-12*t];
  },
};

export function drawDive(ctx:CanvasRenderingContext2D,id:DiveId,t:number):Hit[] {
  const [x,y]=scenes[id](paperPen(ctx),t);
  const wide=id==="dive-sipadan" || id==="dive-moalboal";
  return [{part:"activate",x:x-(wide?56:30),y:y-(wide?37:27),w:wide?112:60,h:wide?74:54}];
}
