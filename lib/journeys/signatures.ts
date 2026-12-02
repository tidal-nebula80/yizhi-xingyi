import { cut,line,oval,wash,place,type Surface } from "./engraving";
import type { Stop } from "./places";

function tower(c:Surface){
  const steel="#648781";
  for(const x of [66,119])cut(c,`M${x} 143l13 -43 7 1 -12 42Z`,steel);
  for(let i=0;i<4;i++)line(c,`M${75+i*2} ${135-i*8}l${41-i*4} -7 m0 6l-${38-i*4} -7`,steel,1.2);
  cut(c,"M75 103l7 -9h36l8 8 -3 7H79Z","#c6bba1");
  for(const x of [88,110])line(c,`M${x} 94l2 -39`,steel,2);
  for(let y=62;y<94;y+=7)line(c,`M89 ${y}l22 -6m-21 0l21 6`,steel,.8);
  cut(c,"M82 56l1 -15 32 -2 3 15 -5 5H86Z","#9bb5a6");
  for(let i=0;i<6;i++)line(c,`M${85+i*5} 45v8`,"#e4d9ab",1.7);
  cut(c,"M85 40l4 -7h20l5 7Z","#b6c3ae");line(c,"M100 34V16","#627c73",1.5);
}
function teaPavilion(c:Surface,gold:boolean,corner:boolean){
  const roof=gold?"#9d845d":corner?"#bd945c":"#667e7e",body=gold?"#d5b461":"#b8846c";
  cut(c,"M27 140l27 -9 95 -3 25 10 -23 8 -110 1Z","#ccba98");
  for(let i=0;i<(gold||corner?3:2);i++){
    const x=48+i*12,y=131-i*26,w=106-i*24;
    cut(c,`M${x} ${y}v-19h${w}v19Z`,body);
    for(let j=1;j<7;j++){const xx=x+j*w/7;cut(c,`M${xx-4} ${y-15}h6v9h-6Z`,gold?"#93835e":"#82938a");line(c,`M${xx-5} ${y}v-19`,"#785d51",1);}
    cut(c,`M${x-12} ${y-19}q14 1 21 -7l12 -9h${w-41}q10 11 24 12l9 -2 -6 6q-${w/2} 11 -${w+13} 0Z`,roof);
    for(let q=0;q<12;q++){const xx=x+q*w/12;line(c,`M${xx+4} ${y-25}l-4 6`,gold?"#e8d4a0":"#c5b791",.55);}
    line(c,`M${x-4} ${y-2}h${w+8}`,"#e5cd9f",1.4);
  }
  if(gold){line(c,"M101 49l2 -6 -4 -4 7 3 5 -2 -3 5 -5 1","#b18a47",1.4);}
}
function track(c:Surface,funicular:boolean){
  if(funicular){
    cut(c,"M16 140l100 -66 62 4 -106 70Z","#c1ae97");
    line(c,"M33 141l95 -65m-75 69l94 -67","#716e68",1.3);
    for(let i=0;i<10;i++)line(c,`M${36+i*9} ${140-i*6.2}l19 2`,"#9b8b74",1.4);
    return;
  }
  cut(c,"M40 141V72l83 -8 34 15v62Z","#cbb8a6");
  cut(c,"M123 65l35 14v62l-35 -6Z","#ad9a8c");
  for(let j=0;j<5;j++)for(let i=0;i<7;i++){
    const x=44+i*11,y=74+j*12-i*.8;cut(c,`M${x} ${y}l7 -.6v5l-7 .6Z`,"#8d9d9e");
  }
  cut(c,"M31 112l90 -10v17l-90 10Z","#555f61");cut(c,"M11 128l117 -14 45 2 -118 17Z","#b2b6a6");
  cut(c,"M22 113l59 -7q5 -.4 10 6l-3 6 -67 8Z","#afb9ab");
  line(c,"M24 122l63 -8","#ad6958",2);for(let i=0;i<9;i++)line(c,`M${26+i*6} ${116-i*.67}v4`,"#4d676e",3);
}
function wheel(c:Surface,name:string){
  const london=name.includes("伦敦"),vienna=name.includes("普拉特"),tianjin=name.includes("天津");
  const x=99,y=88,r=vienna?43:49,ink=vienna?"#a16452":london?"#7c9498":"#829c9b";
  cut(c,`M64 144l34 -60 6 2 -29 59Z M104 84l28 57 -8 1 -25 -54Z`,"#adb5a4");
  if(tianjin){cut(c,"M16 139l152 -6 16 4 -159 8Z","#c2c6b7");line(c,"M30 143l30 -30 78 -4 33 28","#94a7a5",2);}
  const n=vienna?15:london?32:24;
  for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n,xx=x+r*Math.cos(a),yy=y+r*Math.sin(a);
    line(c,`M${x} ${y}L${xx} ${yy}`,ink,.52);
    if(vienna){cut(c,`M${xx-3} ${yy+2}h6v4h-6Z`,"#a65d4e");}
    else oval(c,xx,yy,2.65,1.65,london?"#c6d8d3":"#dfbb9d");
  }
  for(const rr of [r-1,r-3]){c.beginPath();c.arc(x,y,rr,0,Math.PI*2);c.strokeStyle=ink;c.lineWidth=1;c.stroke();}
  oval(c,x,y,4,4,"#cfb89b");
}
function mats(c:Surface){
  for(const [x,y,color] of [[43,119,"#a4bdab"],[100,125,"#c7a4a6"]] as const){
    cut(c,`M${x} ${y}l38 -9 24 15 -42 12Z`,color);
    line(c,`M${x+7} ${y}l29 -7m-14 21l32 -9`,"#ece1c9",1.2);
    oval(c,x+7,y-2,8,4.5,color);
  }
}
export function paintInterior(c:Surface,stop:Stop){
  const name=stop[3],art=stop[4];
  if(art==="stage"||name.includes("爵士")||name.includes("广播室")){
    const open=name.includes("露天"),radio=name.includes("广播室"),orchestra=/交响|金色大厅/.test(name);
    cut(c,"M21 137l31 -13 112 -2 16 9 -31 14 -111 2Z",wash(c,"#cfb188","#a68266"));
    if(open){
      line(c,"M29 131V64l143 -3v67m-144 -59l141 -3","#728080",2);
      for(let i=0;i<12;i++)line(c,`M${30+i*11.6} 66l6 -4 5 4`,"#899590",.8);
      for(const x of [36,157])cut(c,`M${x} 126v-33h12v33Z`,"#5d6267");
    }else if(!radio){
      cut(c,"M26 131V64q18 -7 34 -3q-3 29 -22 44l5 25Z M176 129V62q-17 -6 -32 -3q4 26 21 45l-6 24Z",orchestra?"#c3a574":"#ac7276");
      for(let j=0;j<4;j++){line(c,`M${31+j*6} 66q0 20 -6 39 M${168-j*5} 64q1 22 7 39`,orchestra?"#9d875e":"#815864",.9);}
    }
    if(radio){
      cut(c,"M38 119l38 -13 55 8 -38 14Z","#83969a");
      for(let i=0;i<7;i++){line(c,`M${55+i*7} 119l8 -3`,"#eee3c3",1.4);oval(c,64+i*7,115-i*.22,1.4,1,"#a57766");}
    }else{
      const n=orchestra?8:open?2:3;
      for(let i=0;i<n;i++){
        const x=52+(i%4)*27+(Math.floor(i/4)*7),y=125-Math.floor(i/4)*14;
        cut(c,`M${x} ${y}l-1 -9 10 -.4 1 8Z`,"#956e59");
        line(c,`M${x} ${y+1}v5m10 -6v4m3 -3v-14l8 -2`,"#646369",.9);
        cut(c,`M${x+8} ${y-19}l12 -1 -1 6 -12 1Z`,"#d9ccb2");
      }
    }
    return true;
  }
  if(name.includes("手冲咖啡")){
    cut(c,"M23 131l35 -14 104 3 17 10 -37 13Z","#c39d78");
    line(c,"M69 121V83h30m-22 0v39","#756b61",2.3);
    cut(c,"M75 87h25l-9 14h-7Z","#d2ad87");
    for(let j=0;j<5;j++)line(c,`M${78+j*4} 88l${(2-j)*1.6} 9`,"#9d816a",.65);
    cut(c,"M81 105h14l4 13q-7 5 -21 0Z","#c0c9b7");cut(c,"M79 114q7 2 18 0l1 4q-10 4 -19 0Z","#9a775e");
    oval(c,128,117,11,9,"#9daba6");line(c,"M119 117q-9 -2 -14 -13m32 11q14 -11 12 1q-2 6 -11 5","#7a8782",2.7);return true;
  }
  if(name.includes("瑜伽")){mats(c);return true;}
  return false;
}
export function paintSignature(c:Surface,stop:Stop){
  const name=stop[3];
  if(name==="通天阁")tower(c);
  else if(name==="李子坝轨道站")track(c,false);
  else if(name.includes("缆车坡道")||name.includes("电车坡道"))track(c,true);
  else if(name==="金阁寺" || name==="故宫角楼")teaPavilion(c,name==="金阁寺",name==="故宫角楼");
  else if(stop[4]==="wheel")wheel(c,name);
  else return false;
  return true;
}
