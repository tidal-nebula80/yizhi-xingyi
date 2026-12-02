import {cut,line,oval,wash,type Surface} from "./engraving";
import type {Stop} from "./places";

function wall(c:Surface,x:number,y:number,w:number,h:number,col:string,rows:number,cols:number){
  cut(c,`M${x} ${y}l3 -${h}h${w-6}l3 ${h}Z`,col);
  for(let row=0;row<rows;row++)for(let i=0;i<cols;i++){
    const xx=x+5+i*(w-8)/cols,yy=y-h+5+row*(h-5)/rows;
    cut(c,`M${xx} ${yy}h3v4h-3Z`,"#675c53","#8c7661",.4);
  }
  line(c,`M${x+1} ${y-h+1}h${w-2}`,"#845c4e",2);
}
function potala(c:Surface){
  cut(c,"M10 143l18 -16 17 -2 26 -25 27 6 16 -10 21 21 24 3 25 22Z","#b69e85");
  wall(c,26,131,55,24,"#ebdfcb",2,7);wall(c,42,114,48,25,"#f2e6ce",2,6);
  wall(c,68,118,60,40,"#f2e3cb",3,8);wall(c,89,102,44,36,"#9b5a49",3,5);
  wall(c,112,121,40,32,"#a96854",2,5);wall(c,136,130,29,22,"#f0e5c9",2,3);
  for(const [x,y] of [[85,80],[106,66],[123,69],[146,91]]){
    cut(c,`M${x-7} ${y}l3 -4 5 -1 4 -3 6 5 2 2Z`,"#d0aa65");
  }
  line(c,"M36 138l33 -8 -12 -4 29 -7","#eaddc6",2.2);
}
function basilica(c:Surface,gaudi:boolean){
  if(!gaudi){
    cut(c,"M30 141v-52l32 -25 20 13 27 -38 25 30 21 8 11 14v47Z","#b6b1a3");
    for(let i=0;i<4;i++){
      const x=36+i*37,h=i===2?61:40;
      cut(c,`M${x} 106v-${h-20}l6 -22 7 22v${h-20}Z`,"#87958c");
      line(c,`M${x+6} ${105-h}v-8`,"#6f786f",1);
    }
    oval(c,92,96,9,9,"#889f9e");for(let i=0;i<8;i++){
      const a=i*Math.PI/4;line(c,`M92 96l${Math.sin(a)*9} ${Math.cos(a)*9}`,"#d8c9b0",.85);}
  }else{
    for(const [x,y,w] of [[51,62,12],[74,45,13],[123,44,13],[147,60,12]]){
      cut(c,`M${x-w} 131Q${x-w*.5} ${y+14} ${x-2} ${y}q2 -5 5 0Q${x+w*.6} ${y+19} ${x+w} 132Z`,wash(c,"#ddbf90","#a58a70"));
      for(let j=0;j<10;j++){const yy=y+8+6*j;line(c,`M${x-1-j*.34} ${yy}l${3+j*.62} -2`,"#877962",.86);}
      oval(c,x,y-2,3.8,4.6,x%2?"#96ab9a":"#c3a984");line(c,`M${x} ${y-6}v-3`,"#887d67");
    }
    cut(c,"M35 141l11 -30 13 2 17 -28 11 13 14 -24 15 27 11 -7 20 20 19 25Z","#c6af8e");
    for(const [x,y,w] of [[66,137,8],[101,138,13],[137,137,8]]){
      cut(c,`M${x-w} ${y}q0 -14 ${w} -25q${w} 11 ${w} 25Z`,"#766f63");
      line(c,`M${x-w-3} ${y}q1 -20 ${w+3} -29q${w+5} 15 ${w+3} 29`,"#e0c8a1",1.2);
    }
  }
}
function templeGate(c:Surface){
  cut(c,"M27 144v-61h16v61Z M153 143v-61h17v61Z","#ac6152");
  cut(c,"M17 81q17 -1 28 -19l94 -3q11 14 39 16l-9 8q-75 7 -152 1Z","#748785");
  cut(c,"M27 84l135 -5v10L28 93Z","#af6754");
  for(let i=0;i<12;i++)line(c,`M${32+i*11} 83l4 -9`,"#a3b3a6",.8);
  for(const x of [44,129]){
    cut(c,`M${x} 135V94h21v41Z`,"#937a67");
    for(let i=0;i<5;i++)line(c,`M${x+2+i*4} 95v38`,"#bfa17b",.9);
  }
  cut(c,"M81 95q4 -10 21 -9q18 1 19 12l-2 24q-3 11 -19 12q-17 -2 -18 -12Z","#b95345");
  for(let i=0;i<5;i++)line(c,`M84 ${97+i*7}q17 4 34 -1`,"#9b4e40",.65);
  cut(c,"M89 89h22v4H89Z M88 127l24 1 -2 5H91Z","#bba06d");
  c.save();c.fillStyle="#443e3c";c.font='bold 12px serif';c.textAlign="center";c.fillText("雷",101,106);c.fillText("門",101,119);c.restore();
}
function truss(c:Surface,placeName:string){
  const movable=placeName==="解放桥", count=movable?2:placeName==="黄河中山桥"?5:6;
  const step=160/count,steel=movable?"#829795":"#899391";
  cut(c,"M14 131l171 -3v5l-171 4Z",steel);
  for(let i=0;i<count;i++){
    const x=18+i*step,h=movable?16:21;
    line(c,`M${x} 129v-${h*.65}l${step*.36} -${h*.35}h${step*.33}l${step*.31} ${h*.35}v${h*.65}`,steel,2);
    for(let j=0;j<4;j++)line(c,`M${x+j*step/4} 129l${step/4} -${h*.7}m-${step/4} 0l${step/4} ${h*.7}`,steel,.95);
    if(i%2===0)cut(c,`M${x+1} 133h5v11h-6Z`,"#b9a991");
  }
  if(placeName==="长江大桥")line(c,"M15 137l171 -4","#737f7e",2.4);
}

export function paintMonument(c:Surface,stop:Stop){
  switch(stop[3]){
    case "布达拉宫":potala(c);break;
    case "圣家堂":basilica(c,true);break;
    case "圣维特大教堂":basilica(c,false);break;
    case "浅草寺雷门":templeGate(c);break;
    case "解放桥":case "黄河中山桥":case "长江大桥":truss(c,stop[3]);break;
    default:return false;
  }
  return true;
}
