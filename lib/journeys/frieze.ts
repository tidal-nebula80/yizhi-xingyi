import type { Stop } from "./places";

type Setting = "room" | "park" | "snow" | "sand" | "street" | "water";
type Brush = CanvasRenderingContext2D;

function cut(c:Brush, outline:string, fill:string){
  const piece=new Path2D(outline);
  c.fillStyle=fill;c.fill(piece);
  c.strokeStyle="#fff6de";c.lineWidth=1.3;c.stroke(piece);
  c.strokeStyle="#626867";c.lineWidth=.48;c.stroke(piece);
}

function bough(c:Brush, x:number, y:number, scale:number, flowers:boolean){
  c.save();c.translate(x,y);c.scale(scale,Math.abs(scale));
  cut(c,"M0 0 Q8 -17 22 -28 L25 -28 Q10 -16 2 0Z","#a28b72");
  for(let i=0;i<5;i++){
    c.save();c.translate(4+i*3.6,-7-i*4.4);
    cut(c,"M0 0 Q-8 -1 -7 -8 Q0 -8 0 0Z",i%2?"#7a9b87":"#99b89a");
    cut(c,"M0 0 Q2 -6 9 -5 Q6 1 0 0Z","#b4c39f");
    if(flowers && i%2===0){
      cut(c,"M0 -3 Q-4 -1 -4 -4 Q-7 -7 -3 -8 Q-1 -12 1 -8 Q6 -8 5 -5 Q3 -2 0 -3Z","#e8ada9");
    }
    c.restore();
  }
  c.restore();
}

function shoreline(c:Brush,water:boolean,seed:number){
  const edge=water?"#9ac7c1":"#b9c9a0";
  cut(c,"M12 145 Q35 131 68 138 Q105 144 129 135 Q160 126 186 137 L181 147 Q153 150 131 152 Q89 155 63 152 Q33 153 12 145Z",edge);
  cut(c,"M18 146 Q40 142 59 145 Q76 149 92 147 Q65 153 39 150Z","#c8d8ba");
  c.strokeStyle=water?"#598f93":"#869675";c.lineWidth=.7;
  for(let i=0;i<12;i++){
    const x=29+(i*29+seed)%143,y=141+(i*7+seed)%9;
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+2,y+1,x+5+i%4,y-.3);c.stroke();
  }
}

function mountains(c:Brush,snow:boolean,desert:boolean){
  cut(c,"M8 140 Q32 117 45 119 L74 93 L96 110 L112 103 L134 123 L160 97 L190 131 L178 146 L26 148Z",desert?"#dfb98b":"#b2c7bd");
  cut(c,"M74 93 L61 118 L71 112 L81 114 L84 106Z",snow?"#fff8e9":"#d4dfcb");
  cut(c,"M160 97 L147 119 L157 115 L171 123Z",snow?"#fcf5e6":"#d5dfcc");
  cut(c,"M11 144 Q36 132 62 136 T111 137 Q146 121 187 134 L178 149 Q92 159 11 144Z",desert?"#cfa876":snow?"#dedfd3":"#9db6a4");
}

function lamp(c:Brush,x:number,y:number){
  c.save();c.translate(x,y);
  cut(c,"M-2 0 L-1 -24 L1 -24 L2 0Z","#788c87");
  cut(c,"M-4 -32 L4 -32 L2 -24 L-2 -24Z","#f2d494");
  cut(c,"M-5 -32 L0 -36 L5 -32Z","#7c8e86");
  c.restore();
}

function interior(c:Brush,stop:Stop){
  const art=stop[4];
  cut(c,"M11 145 L134 134 L188 140 L63 154Z","#c6ab92");
  cut(c,"M11 145 L63 154 L188 140 L186 144 L63 158 L12 149Z","#ab917c");
  if(art==="stage" || art==="cinema"){
    for(const x of [19,176]){
      c.save();c.translate(x,111);c.scale(x===19?1:-1,1);
      cut(c,"M0 -30 Q9 -33 15 -31 Q14 -12 5 -2 L10 23 L0 26Z","#bf8186");
      cut(c,"M1 -2 L7 -4 L8 -1 L1 2Z","#e5c27b");c.restore();
    }
  } else if(art==="workshop" || art==="studio"){
    c.save();c.translate(152,140);
    cut(c,"M0 -7 L12 -8 L11 0 L2 1Z","#9eaeb0");
    cut(c,"M3 -8 L0 -20 L2 -21 L5 -8Z","#bc9070");
    cut(c,"M7 -8 L10 -25 L12 -26 L9 -8Z","#808e93");c.restore();
  } else if(art==="books" || art==="office" || art==="window"){
    cut(c,"M21 138 L37 136 L36 144 L24 145Z","#cd987e");bough(c,28,138,.42,false);
  }
}

const scenery=new Map<string,HTMLCanvasElement>();
export function scenicFrieze(ctx:Brush,stop:Stop,setting:Setting){
  const key=stop[1]+stop[3];
  let sheet=scenery.get(key);
  if(!sheet){
    sheet=document.createElement("canvas");sheet.width=600;sheet.height=252;
    const c=sheet.getContext("2d")!;
    c.scale(3,3);c.translate(0,-78);c.lineJoin="round";c.lineCap="round";
    const seed=Array.from(key).reduce((a,ch)=>(a*31+ch.charCodeAt(0))>>>0,7);
    if(setting==="room")interior(c,stop);
    else if(setting==="sand"||setting==="snow")mountains(c,setting==="snow",setting==="sand");
    else if(setting==="street"){
      cut(c,"M10 144 L139 130 L190 138 L65 154Z","#d6c6b0");
      for(let i=0;i<8;i++){
        c.strokeStyle="#af9f8c";c.lineWidth=.6;c.beginPath();c.moveTo(24+i*17,144-i*.9);c.lineTo(39+i*17,149-i*1.6);c.stroke();
      }
      lamp(c,seed%2?25:173,140);
    } else {
      shoreline(c,setting==="water",seed%143);
      bough(c,seed%2?17:180,145,seed%2?.66:-.66,/樱|花|春|桃|梅/.test(stop[3]));
    }
    if(scenery.size>=32)scenery.delete(scenery.keys().next().value!);
    scenery.set(key,sheet);
  }
  ctx.drawImage(sheet,0,78,200,84);
}
