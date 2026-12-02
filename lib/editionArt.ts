import { drawJourney } from "./journeys/art";
import { isDive } from "./dives/catalog";
import { drawDive } from "./dives/art";
import { finishPaper } from "./paperFinish";
import { isStop } from "./journeys/places";
import { isAtlas } from "./atlas";
import { drawAtlas } from "./atlas/render";
import { isNewEdition } from "./newDateEditions";
import { drawNewEdition } from "./newEditionPaper";
import { drawOuting } from "./outingArt";
import { paperPen } from "./paperPen";
import { openedBoxes, type DatePage } from "./dateEditions";

const ink="#514591", cream="#fcf2dc", mint="#bfd3c9", pink="#e8b6bd", wood="#d2b396", lilac="#c7bfdc";
type Point = [number,number];
export type Hit = { part:string; x:number; y:number; w:number; h:number };
export function drawEdition(ctx:CanvasRenderingContext2D,page:DatePage,t:number,phase:number,photo?:CanvasImageSource):Hit[] {
  const hits=drawPaperScene(ctx,page,t,phase,photo);
  finishPaper(ctx);
  if (!photo || page.kind==="moving" || page.kind==="aquarium") return hits;
  // The original two photo-bearing pieces have their own frame and reveal.
  ctx.save();
  ctx.translate(164,170);ctx.rotate(-.09);
  ctx.shadowColor="#55435e44";ctx.shadowBlur=3;ctx.shadowOffsetY=1;
  ctx.fillStyle="#fff6df";ctx.fillRect(-16,-15,32,33);
  ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  const size=photo as {width:number;height:number};
  const sw=Number(size.width),sh=Number(size.height);
  if(sw>0 && sh>0){
    const side=Math.min(sw,sh);
    ctx.drawImage(photo,(sw-side)/2,(sh-side)/2,side,side,-13,-12,26,26);
  }
  ctx.restore();
  return [...hits,{part:"letter",x:146,y:152,w:36,h:39}];
}

function drawPaperScene(ctx:CanvasRenderingContext2D,page:DatePage,t:number,phase:number,photo?:CanvasImageSource):Hit[] {
  const hits:Hit[]=[];
  const hit=(part:string,x:number,y:number,w:number,h:number)=>hits.push({part,x,y,w,h});
  ctx.setTransform(ctx.canvas.width/200,0,0,ctx.canvas.height/200,0,0);
  ctx.clearRect(0,0,200,200);ctx.lineCap="round";ctx.lineJoin="round";
  const pen = paperPen(ctx);
  const {path,line,oval,rect,at,label,star}=pen;
  function chair(x:number,y:number,flip:boolean){
    at(x,y,()=>{if(flip)ctx.scale(-1,1);path("M-11 -11 L-9 -38 Q-6 -44 6 -40 L8 -22 23 -18 23 -12 9 -8Z",mint);
      line("M-8 -31 L5 -34 M-8 -27 L5 -30 M-6 -9 L-8 8 M16 -13 L18 3",2.6);});
  }
  function cup(x:number,y:number,color:string){
    at(x,y,()=>{oval(0,1,13,4,cream);oval(9,-7,4.5,4,cream);
      path("M-9 -11 Q-8 2 0 1 Q9 1 9 -11Z",color);oval(0,-11,9,3,"#a8826e");
      line("M-3 -11 Q-2 -13 0 -11 Q3 -13 4 -11 Q2 -9 0 -9Z",.65,"#fff0d7");});
  }
  if(isDive(page.kind)) return drawDive(ctx,page.kind,t);
  if(isStop(page.kind)) return drawJourney(ctx,page.kind,t);
  if(isAtlas(page.kind)) return drawAtlas(ctx,page.kind,t);
  if(isNewEdition(page.kind)) return drawNewEdition(page.kind,pen,t);
  if(drawOuting(page,t,photo,pen,hit,ctx)) return hits;
  if(page.kind==="cafe"){
    chair(47,159,false);chair(153,152,true);
    oval(101,177,21,5,wood);rect(97,125,7,51,wood);oval(101,127,53,16,wood);oval(101,124,53,16,"#efd5b9");
    const cx=75+26*t;cup(cx,124,pink);cup(122,120,mint);
    if(t>.82)for(let i=0;i<3;i++){const y=99-i%2*4+Math.sin(phase+i)*2;line(`M${102+i*8} ${y} q-4 -4 0 -8 t0 -8`,1.2,"#9b8da8");}
    hit("cup",cx-15,100,34,30);hit("cup",108,98,34,30);
  } else if(page.kind==="wheel"){
    const cx=100,cy=84,r=57;
    path("M61 177 L96 83 103 84 72 176Z",mint);path("M97 84 L105 82 143 173 133 176Z",wood);
    rect(52,177,96,6,cream);oval(cx,cy,r,r,"#eee5ef");
    // Openwork: erase the inside of the rim, then draw the spokes over the supports.
    ctx.save();ctx.globalCompositeOperation="destination-out";ctx.beginPath();ctx.arc(cx,cy,r-3,0,Math.PI*2);ctx.fill();ctx.restore();
    line("M66 173 L100 84 138 173",3,"#9a8ba4");
    const cabins:Point[]=[];
    for(let i=0;i<8;i++){const a=Math.PI*(.5-t)+i*Math.PI/4;
      const x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;cabins.push([x,y]);line(`M${cx} ${cy} L${x} ${y}`,1.25);}
    oval(cx,cy,6,6,cream);
    cabins.forEach(([x,y],i)=>at(x,y,()=>{line("M0 0V5");path("M-8 7 Q0 1 8 7 L8 16 Q0 21 -8 16Z",i===0?pink:cream);rect(-5,8,10,5,"#c8dfdf");}));
    hit("wheel",30,21,140,141);
    if(t>.95){at(100,33,()=>{rect(-10,-5,20,12,cream);line("M-10 -5 L0 2 10 -5");});hit("letter",85,23,30,24);}
  } else if(page.kind==="moving"){
    // Unpacking kit stays beside the cartons as their contents are moved.
    at(157,155,()=>{oval(0,0,7,4,wood);oval(0,0,3.3,1.8,cream);line("M6 0q8 1 11 -3",1.8,wood);});
    at(32,128,()=>{path("M-6 0l13 -4 5 3 -13 5Z",cream);line("M-3 0l7 -2",.7);});
    const opened=openedBoxes(page);
    function carton(x:number,y:number,i:number){
      at(x,y,()=>{path("M-18 -15 L-3 -23 17 -16 17 5 1 13 -18 5Z",wood);
        line("M-18 -15 L1 -8 17 -16 M1 -8 V13");path("M-12 -18 L7 -11 11 -13 -8 -20Z",cream);label("↑ ↑",-7,1,5);});
      hit("box"+i,x-21,y-23,42,38);
    }
    for(let i=0;i<3;i++)if(!opened.includes(i))carton(48+i*42,155+i%2*12,i);
    page.positions.forEach(([x,y],i)=>{
      if(!opened.includes(i))return;
      at(x,y,()=>{
        if(i===0){oval(0,2,13,3,wood);rect(-1,-41,3,42,wood);path("M-9 -55 L8 -55 15 -39 Q0 -35 -15 -39Z",cream);}
        if(i===1){chair(0,0,false);}
        if(i===2){rect(-15,-32,30,34,cream);
          if(photo)ctx.drawImage(photo,-12,-29,24,24);else {rect(-12,-29,24,23,blue);oval(5,-23,3,3,cream);path("M-11 -7 L-6 -16 0 -12 4 -19 11 -7Z",mint);}}
      });
      hit("item"+i,x-20,y-(i===0?57:42),43,i===0?64:52);
    });
  } else if(page.kind==="coast"){
    at(153,105,()=>{path("M-17 3q16 3 33 -2l-7 6h-20Z",wood);path("M-11 0l13 -23v22Z",cream);line("M3 1v-26",.9);});
    at(28,164,()=>{oval(0,0,4,1.8,cream);line("M-3 -.2l2 -2m1 2l1 -2",.55);});
    const x=101,y=53+t*58;
    oval(x,y,16,16,t>.55?"#eab294":"#f5cb98");
    if(t>.55)for(const [x,y,r] of [[37,48,2.8],[136,24,2],[163,55,2.9],[66,28,1.8]])star(x,y,r);
    path("M22 119 Q46 115 66 119 T116 119 T170 117 L178 122 Q148 127 122 123 T67 124 T22 122Z","#bfdbdc");
    for(let i=0;i<4;i++){const w=15-i*2;line(`M${x-w} ${125+i*2} q${w} 1 ${2*w} 0`,1,"#e3b882");}
    at(55,158,()=>{path("M-16 -30 L7 -34 18 -7 -6 -3Z",pink);line("M-16 -31 L3 12 M20 -8 L-13 14",2);line("M-9 -29 L2 -8 M-1 -30 L9 -9",1.4,"#fff4df");});
    at(130,163,()=>{path("M-16 -30 L7 -34 18 -7 -6 -3Z",mint);line("M-16 -31 L3 12 M20 -8 L-13 14",2);line("M-9 -29 L2 -8 M-1 -30 L9 -9",1.4,"#fff4df");});
    hit("sun",x-21,y-21,42,42);
  } else {
    path("M33 157 L109 136 168 149 90 178Z",wood);path("M33 157 L90 178 90 185 33 164Z","#baa28f");path("M90 178 L168 149 168 156 90 185Z",wood);
    for(let i=0;i<7;i++){
      const x=42+i*15,y=153-i*2.7-(i===3?35*t:0),h=41+i%3*5;
      at(x,y,()=>{path(`M0 0 L-4 ${-h} L6 ${-h-3} L11 -3Z`,[mint,cream,lilac,pink][i%4]);
        line(`M-2 ${-h+7} l9 -2 M0 -8 l8 -2`);if(i===3)path(`M0 ${-h-2} L4 ${-h-3} L6 ${-h+12} L3 ${-h+9} L1 ${-h+12}Z`,"#b8697c");});
    }
    if(t>.65){at(111,110,()=>{path("M-24 -22 Q-14 -24 0 -17 Q12 -25 24 -23 L25 4 Q10 4 1 10 Q-10 3 -23 4Z",cream);line("M0 -17 L1 10 M-18 -16 l12 3 M6 -13 l12 -3");path("M7 -13 L12 -15 13 9 10 7 8 10Z",pink);});}
    hit("book",74,68-25*t,41,89);if(t>.65)hit("letter",84,82,58,44);
  }
  return hits;
}
const blue="#d5e4eb";
