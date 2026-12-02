import { openedBoxes, type DatePage } from "./dateEditions";
import type { PaperPen } from "./paperPen";

type Hit = (part:string,x:number,y:number,w:number,h:number)=>void;
const cream="#fff0cf", rose="#e6b3af", sage="#bfd5bd", lake="#b2d9df", wood="#d7b192", ink="#635883";

function supper(t:number,p:PaperPen,hit:Hit){
  p.rect(48,140,6,35,wood);p.rect(143,138,6,32,wood);
  p.oval(100,141,79,20,wood);p.oval(100,136,80,21,"#f1d9bc");
  p.oval(99,124,35,14,"#aab9bb");p.oval(99,118,37,15,cream);
  p.oval(99,118,33,12,"#da987e");p.path("M99 106 Q121 111 99 118 T100 130 Q70 129 66 118 Q66 111 99 106Z","#f4da9e");
  for(const [x,y] of [[85,115],[80,121],[112,120]])p.oval(x,y,3,1.6,sage);
  p.oval(46,134,13,5,cream);p.path("M137 132 Q140 149 151 146 Q159 146 163 132Z",lake);p.oval(150,132,13,4,cream);
  p.line("M122 108 L143 87 M125 109 L147 88",1.4,wood);
  const first=Math.min(1,t*2),second=Math.max(0,t*2-1);
  const x=46+54*first+50*second,y=132-15*first+13*second-15*Math.sin(Math.PI*(first+second));
  p.oval(x,y,6.5,4.2,rose);p.line(`M${x-3} ${y} q2 -3 5 -1`,.6);
  for(let i=0;i<3;i++)p.line(`M${86+i*11} 98 q-4 -5 0 -10 t0 -9`,.9,"#ac96a5");
  if(t<.25)hit("food",28,119,37,31);else if(t<.8)hit("pot",63,102,72,32);else hit("letter",134,117,33,35);
}
function groceries(page:DatePage,p:PaperPen,hit:Hit){
  const basket=openedBoxes(page);
  p.rect(38,97,4,52,wood);p.rect(157,97,4,52,wood);p.rect(32,95,136,6,wood);
  p.path("M51 123 L59 153 113 153 125 124Z","#c2d7d1");p.line("M37 114 L47 114 58 158 112 158",2.4);
  for(let i=0;i<6;i++)p.line(`M${56+i*12} 126 l2 23`,.65);p.line("M55 135H119 M58 144H116");
  p.oval(63,163,4,4,ink);p.oval(108,163,4,4,ink);
  for(let i=0;i<3;i++){
    const chosen=basket.includes(i),x=chosen?66+basket.indexOf(i)*17:52+i*45,y=chosen?137:94;
    p.at(x,y,()=>{
      if(i===0){p.path("M-9 -24 L9 -24 7 0 -8 0Z",rose);p.line("M-7 -20 H7 M-6 -3 H6");p.oval(0,-12,4,3,cream);}
      else if(i===1){p.path("M-7 -18 L-3 -26 5 -26 9 -18 9 0 -7 0Z",lake);p.rect(-5,-14,12,9,cream);}
      else {p.path("M-10 -3 Q-9 -13 -2 -21 Q5 -29 9 -22 Q11 -14 -3 -1Z",wood);p.line("M-2 -18 l6 2 M-5 -12 l6 2");}
    });
    if(!chosen)hit("goods"+i,x-17,y-32,34,35);
  }
  if(basket.length===3){
    p.path("M133 108 L156 111 153 151 150 149 147 152 144 150 141 152 131 149Z",cream);
    p.label("TOTAL",144,120,5);p.line("M136 124l15 2 M136 129l14 2 M135 136l14 2");
    hit("letter",126,104,35,52);
  }
}
function park(t:number,p:PaperPen,hit:Hit){
  p.path("M47 162 Q51 117 49 80 L39 61 43 57 54 72 61 53 66 55 58 79 56 163Z",wood);
  const sway=Math.sin(t*Math.PI*4)*4;
  p.at(sway,0,()=>{
    p.path("M24 76 Q12 60 28 49 Q23 36 40 35 Q47 17 62 29 Q78 21 87 38 Q107 38 105 55 Q119 68 103 79 Q83 87 67 78 Q48 92 24 76Z","#c3d4ab");
    p.line("M32 65q5 4 9 -1 M64 45q4 5 8 1 M82 63q6 4 9 -2");
  });
  p.line("M72 128v37 M149 125v37 M79 116v38 M150 112v37",3.1);
  for(let i=0;i<3;i++)p.path(`M68 ${101+i*8} L154 ${97+i*8} 154 ${103+i*8} 68 ${107+i*8}Z`,wood);
  p.path("M70 126 L155 122 166 131 80 138 67 132Z","#e7c69e");
  p.path("M127 120 q-1 -12 5 -13 q8 -1 10 12 l5 7 -22 1Z",rose);p.line("M130 114 q4 -10 8 0");
  for(let i=0;i<5;i++){
    const f=Math.min(1,Math.max(0,t*1.5-i*.10));
    const x=47+i*10+f*(25+i*2)+Math.sin(f*6+i)*4,y=45+(i%3)*6+f*(85-(i%3)*6);
    p.at(x,y,()=>p.path("M-3 1 Q-2 -4 4 -4 Q4 1 -3 1Z",i%2?"#dfb17e":"#e9c990"));
  }
  hit("branch",17,24,95,65);
}
export function trackAngle(x:number,y:number){return Math.atan2((y-136)/23,(x-100)/68);}
function track(t:number,p:PaperPen,hit:Hit){
  p.oval(100,137,80,31,"#cf998e");p.oval(100,136,57,15,"#bdd4ad");
  p.line("M100 111 C190 111 195 161 100 162 C7 162 9 111 100 111Z",1,cream);
  p.line("M157 137l21 2",2,cream);
  p.rect(76,80,2,34,wood);p.rect(117,80,2,34,wood);p.rect(74,77,48,22,"#bcd1c8");p.label(t>.985?"1 / 1":"0 / 1",98,92,11);
  const a=t*Math.PI*2;
  const x=100+68*Math.cos(a),y=136+23*Math.sin(a);
  for(let i=0;i<2;i++)p.at(x-5+i*9,y-4+i*5,()=>{
    p.path("M-6 -3 L-2 -5 1 -2 6 0 Q9 3 5 4 L-6 3Z",i?lake:rose);p.line("M-2 -2 l3 1 M-5 2 l10 1",.5);
  });
  hit("lap",x-16,y-17,35,34);
}
function aquarium(t:number,p:PaperPen,hit:Hit,photo:CanvasImageSource|undefined,ctx:CanvasRenderingContext2D){
  p.path("M23 157 V108 C23 20 177 20 177 108 V157 L168 157 V109 C168 33 32 33 32 109 V157Z",lake);
  p.path("M32 155 Q58 145 82 154 T133 154 Q153 144 169 153 L169 162 32 164Z","#dbcbb1");
  p.rect(88,98,29,34,cream);
  if(photo){ctx.drawImage(photo,90,100,25,24);}else{p.rect(90,100,25,24,lake);p.oval(106,106,3,3,cream);p.path("M91 122 l6 -9 5 5 5 -7 7 12Z",sage);}
  for(let i=0;i<10;i++){
    const side=i%2?1:-1, x=101+side*(5+(i%4)*3+t*(23+(i%5)*4)), y=104+(i%5)*5+Math.sin(t*Math.PI+i)*5;
    p.at(x,y,()=>{ctx.scale(side*(.8+t*.15),.8+t*.15);p.path("M-9 0 Q-2 -8 8 0 Q0 7 -9 0L-15 4 -14 -4Z",i%3?lake:rose);p.oval(4,-1,.9,.9,ink);});
  }
  for(let i=0;i<6;i++)p.oval(42+i*20,81+Math.sin(i*3)*9,1.8,1.8,cream);
  hit("glass",20,48,160,114);if(t>.94)hit("letter",84,95,38,42);
}
function station(t:number,p:PaperPen,hit:Hit){
  p.line("M20 144 L175 128 M25 153 L180 137",2,"#a599a9");
  for(let i=0;i<12;i++)p.line(`M${26+i*13} ${144-i*1.3} l5 7`,2.3,wood);
  const travel=Math.max(0,(t-.25)/.75);
  const x=144-111*travel;
  p.at(x,0,()=>{ // Clip the train at the far edge of the open book.
    const width=Math.min(126,178-x);
    p.path(`M0 133 Q1 119 13 107 Q19 100 29 100 L${width} 100 V130 L9 138Z`,cream);
    p.path("M8 122 Q13 110 22 106 L33 106 27 117Z",lake);
    for(let i=38;i+11<width;i+=17)p.rect(i,105,11,9,lake);
    p.line(`M8 129 L${width} 121`,2.1,"#b57c84");
  });
  p.rect(60,105,39,10,sage);p.oval(80,115,20,3,sage);
  const y=140-t*19;
  p.at(78,y,()=>{p.path("M-14 -16 L14 -13 13 3 -15 0Z",cream);p.label("G  520",0,-5,6);});
  p.line("M65 115l27 1",1.5);hit("ticket",56,y-21,46,32);
  if(t>.98)hit("letter",107,102,50,29);
}

export function drawOuting(page:DatePage,t:number,photo:CanvasImageSource|undefined,p:PaperPen,hit:Hit,ctx:CanvasRenderingContext2D){
  switch(page.kind){
    case "hotpot":supper(t,p,hit);break;
    case "market":groceries(page,p,hit);break;
    case "park":park(t,p,hit);break;
    case "track":track(t,p,hit);break;
    case "aquarium":aquarium(t,p,hit,photo,ctx);break;
    case "station":station(t,p,hit);break;
    default:return false;
  }
  return true;
}
