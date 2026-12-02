import type { Stop } from "./places";
import { cut,line,oval,place,seedOf,wash,type Surface } from "./engraving";

function window(c:Surface,x:number,y:number,w:number,h:number,arch=false){
  cut(c,arch?`M${x} ${y+h}v-${h*.65}q${w/2} -${h*.65} ${w} 0v${h*.65}Z`:`M${x} ${y}h${w}v${h}h-${w}Z`,"#84999b","#766f68",.55);
  line(c,`M${x+w/2} ${y+1}v${h-1}m-${w/2+1} 1h${w+2}`,"#e4d6b7",.72);
}
function face(c:Surface,x:number,y:number,r:number,astral=false){
  oval(c,x,y,r+1.5,r+1.5,"#a58c62");oval(c,x,y,r,r,astral?"#607783":"#f4e3bf");
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,dx=Math.sin(a),dy=Math.cos(a);
    line(c,`M${x+dx*r*.94} ${y+dy*r*.94}l${-dx*r*.18} ${-dy*r*.18}`,astral?"#eac58a":"#665f59",r*.082);
  }
  if(astral){oval(c,x+r*.16,y+r*.12,r*.58,r*.58,"#d1af76");oval(c,x+r*.16,y+r*.12,r*.4,r*.4,"#718a96");}
  line(c,`M${x-r*.41} ${y-r*.4}L${x} ${y}l${r*.34} -${r*.67}`,"#5a5554",1.3);
}
function clocks(c:Surface,placeName:string){
  const astral=placeName.includes("天文钟"),station=placeName.includes("中央车站"),orsay=placeName.includes("奥赛");
  if(orsay){
    cut(c,"M27 145V86q0 -49 63 -52q64 -2 73 52v59Z",wash(c,"#a49174","#c6aa87"));
    face(c,94,93,42);line(c,"M50 140h99 M30 137v-38m127 38v-38","#655c57",1.4);return;
  }
  if(station){
    cut(c,"M25 127V76q0 -8 12 -9l125 -1q12 0 12 9v52Z",wash(c,"#88a99a","#c8c0a2"));
    for(let i=0;i<3;i++){window(c,34+i*47,75,35,47,true);line(c,`M${40+i*47} 96h24m-23 8h23m-23 8h23`,"#cfcec0",1.2);}
    cut(c,"M61 140v-17q35 -15 75 0v17Z","#a89270");face(c,100,111,12);face(c,114,112,8);return;
  }
  const big=placeName.includes("伊丽莎白"),steam=placeName.includes("蒸汽");
  const x=big?106:99,w=big?29:steam?20:astral?41:35;
  if(!steam){
    cut(c,`M25 142v-39h151v40Z`,wash(c,"#ddd0ae","#b9a489"));
    for(let i=0;i<12;i++)window(c,28+i*12,114,7,16,true);
  }
  cut(c,`M${x-w/2} 143V59l${w} -2v85Z`,wash(c,astral?"#d2a785":"#dcc596","#b69776"));
  cut(c,`M${x+w/2} 57l9 5v76l-9 5Z`,"#af987b");
  if(steam){
    cut(c,"M85 62l13 -13 14 12 2 4H84Z","#788d86");window(c,92,93,13,39);
    for(let i=0;i<3;i++)line(c,`M${92+i*5} 52q-7 -8 0 -12q8 -6 0 -12`,"#b7b9ac",1.4);
  }else if(big){
    cut(c,"M85 56l5 -7 4 1 11 -28 11 28 4 -1 6 8Z","#647a7d");
    line(c,"M106 23v-9m-17 42v-11m34 12v-10","#856e58",1);
  }else if(astral){
    cut(c,"M72 59l21 -15 24 11 9 7Z","#b27c68");face(c,x,112,10,true);
  }else{
    cut(c,`M${x-23} 62l4 -6 5 -1 3 -8 18 -1 4 10 5 1 4 5Z`,"#8a9083");
  }
  face(c,x,77,w*.36,astral);
  if(!astral&&!steam)for(let i=0;i<4;i++)window(c,x-w/2+3+i*(w-5)/4,99,(w-5)/6,31,true);
  line(c,`M${x-w/2-2} 92h${w+4}m-${w+4} -34h${w+4}`,"#77644f",1.4);
}
function fountain(c:Surface,merlion:boolean){
  if(merlion){
    cut(c,"M36 144q14 -11 35 -7q28 4 65 -1l26 7q-60 12 -126 1Z","#84b5b4");
    cut(c,"M77 138l5 -8q-8 -7 -12 -17q-4 -9 0 -21l-4 -9 3 -8 -4 -6 4 -5 1 -11 7 -2 3 -7 8 3 8 -1 7 6 6 1 3 6 10 4 2 5 -7 3 -14 -1q0 11 -8 16q17 8 19 23q2 9 -3 15q13 -6 23 -3l-7 11 4 4 -14 -1q-13 12 -39 7Z",wash(c,"#fff4d8","#babaa7"));
    line(c,"M72 77q-2 -10 6 -16m-3 23q-1 -9 7 -15m-4 22q3 -11 8 -14m-4 18q3 -9 10 -16m-3 -18q4 -4 8 -1m5 7l7 1m-15 9l-5 5","#968c77",1);
    oval(c,101,61,1.4,1.25,"#625f55");
    for(let j=0;j<4;j++)for(let i=0;i<3;i++)line(c,`M${80+i*8+j*1.3} ${100+j*6}q3 5 7 0`,"#a29e89",.7);
    line(c,"M115 73Q148 66 168 135","#d7efdf",3);line(c,"M115 74Q149 69 168 136","#81b7bb",.9);
  }else{
    cut(c,"M22 135V74l22 -2v-8l34 1V56l50 -2v9h31v7l16 2v62Z",wash(c,"#eddbb6","#c0aa8f"));
    cut(c,"M72 72l26 -14 34 12Z","#e4cda9");
    for(let i=0;i<6;i++)window(c,29+i*24,82,12,17);
    window(c,83,78,32,49,true);
    for(const x of [70,80,121,131]){cut(c,`M${x} 123l1 -49h4l1 49Z`,"#f4e5c4");line(c,`M${x-2} 75h10m-9 47h8`,"#a99379",1);}
    cut(c,"M21 142q7 -10 29 -12l18 -9 20 1 14 -11 18 2 14 14 26 3 20 11q-69 17 -159 1Z","#cbbb9d");
    cut(c,"M26 143q29 -12 47 -8q17 -6 35 -4q24 7 52 7l11 6q-76 9 -145 -1Z","#9ec4bc");
    for(const [x,y,s] of [[99,123,1.2],[71,129,.65],[130,131,.7]])place(c,x,y,s,()=>{
      cut(c,"M-6 0l1 -9 -6 -5 2 -2 6 3 3 -7 5 3 1 6 -3 5 2 7Z","#eadac0");oval(c,2,-23,3,4,"#e0cba9");});
    line(c,"M82 128q2 6 -6 9m26 -11q0 6 5 9m5 -8l7 7","#eef1d9",1.8);
  }
}

function houses(c:Surface,stop:Stop){
  const [,city,,name,art]=stop, seed=seedOf(name);
  const water=["canal","stilts","harbor","arcade"].includes(art),stilt=art==="stilts";
  const dutch=city==="阿姆斯特丹",sf=city==="旧金山",asian=["中国","日本","韩国"].includes(stop[7]),hong=name.includes("洪崖洞");
  const palette=asian?["#eee1c5","#d8c6a9","#e2d4b8","#d9bf9f"]:["#c78c88","#dabc83","#91b7b3","#b4a9be","#e5ba9e"];
  const count=hong?7:dutch||sf?6:5;
  for(let i=0;i<count;i++){
    const w=148/count,x=22+i*w,level=water?135:145-(sf?i*3.4:0),y=level-(hong?50:dutch?47:38)-(seed>>(i%4)*4&7)-i%3*3;
    const base=stilt?level-11:level;
    if(stilt)for(const d of [4,w-5])line(c,`M${x+d} ${base-2}v16m0 -5l5 -7`,"#8b745c",1.65);
    cut(c,`M${x} ${y}h${w}v${base-y}h-${w}Z`,hong?"#a8825d":palette[(i+seed%5)%palette.length]);
    if(dutch){
      cut(c,`M${x} ${y+1}v-4h3v-4h4v-4h4v-4h5v4h4v4h3v4h3v4Z`,palette[(i+seed%5)%palette.length]);
    }else if(asian){
      cut(c,`M${x-3} ${y+2}q7 -2 10 -8l${w*.65} -2q1 7 6 9l-5 3Z`,hong?"#a16c49":"#748381");
    }else{
      cut(c,`M${x-2} ${y+1}l${w*.52} -${sf?16:9} ${w*.55} 8 -1 4Z`,sf?"#9e7d79":"#9b8b82");
    }
    const rows=Math.floor((base-y-5)/12);
    for(let j=0;j<rows;j++)for(let k=0;k<2;k++)window(c,x+3+k*w*.48,y+4+j*12,w*.27,6.8,dutch||sf);
    if(hong||sf||art==="arcade"){
      line(c,`M${x} ${base-9}h${w}m-${w} 3h${w}`,"#7e6a5a",.8);
      for(let j=3;j<w;j+=3.5)line(c,`M${x+j} ${base-9}v4`,"#886e59",.55);
    }
    if(!stilt)window(c,x+w*.39,base-12,w*.23,12,art==="arcade");
    if(water)line(c,`M${x+3} ${level+6}q4 -1 11 0m-6 3h7`,"#94b4aa",.9);
  }
}
function wukang(c:Surface){
  cut(c,"M16 134l81 -40 76 16v31l-76 -1 -81 6Z","#b29985");
  cut(c,"M17 130l75 -61q5 -3 11 0l66 21v47l-70 -12 -82 16Z",wash(c,"#c3836b","#ad7866"));
  for(let i=0;i<4;i++){
    const y=77+i*11;
    line(c,`M19 ${132+i*2}L94 ${y}q4 -2 7 0l67 ${21-i*2}`,"#edd3ab",1.65);
    for(let j=0;j<6;j++){const f=j/6;window(c,96+j*11,y+2+f*18,4,4,false);}
    for(let j=1;j<=6;j++){const f=j/7;const wy=y+(131+i*2-y)*f;window(c,91-73*f,wy+1,3.8,Math.max(1.6,4.5-2*f));}
  }
}
function portico(c:Surface,name:string){
  const saint=name.includes("大三巴");
  const floors=saint?4:3;
  for(let j=0;j<floors;j++){
    const w=[124,100,68,33][j],x=100-w/2,y=141-j*21;
    cut(c,`M${x} ${y}v-23h${w}v23Z`,wash(c,"#e4d4b2","#c6ad90",y-22,y));
    for(let i=0;i<(j<2?5:3);i++)window(c,x+4+i*(w-10)/(j<2?5:3),y-17,w/(j<2?11:8),14,true);
    for(let i=0;i<=4;i++)line(c,`M${x+3+i*(w-6)/4} ${y-1}v-17`,"#f0e2c6",2);
    line(c,`M${x-2} ${y-21}h${w+4}`,"#94826c",1.25);
  }
  const y=140-21*floors;
  cut(c,`M78 ${y+1}l22 -15 23 15Z`,"#d6bc9a");if(saint)line(c,`M100 ${y-14}v-7m-2.5 2.5h5`,"#86755e",1);
}
export function paintCity(c:Surface,stop:Stop){
  const name=stop[3],art=stop[4];
  if(art==="clock"||art==="bigben")clocks(c,name);
  else if(art==="fountain")fountain(c,name==="鱼尾狮公园");
  else if(name==="武康大楼")wukang(c);
  else if(art==="facade")portico(c,name);
  else if(["block","stilts","gables","canal","arcade"].includes(art))houses(c,stop);
  else return false;
  return true;
}
