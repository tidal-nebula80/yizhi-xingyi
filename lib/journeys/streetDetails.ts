import type { Stop } from "./places";
import { cut,line,oval,wash,type Surface } from "./engraving";

function lift(c:Surface){
  for(let i=0;i<3;i++){
    const y=128-i*22;
    cut(c,`M79 ${y}v-22l29 -2 10 5v20l-10 -4Z`,"#829998");
    for(let j=0;j<3;j++)line(c,`M${80+j*9} ${y-2}v-17l8 16v-17l-8 16`,"#dad4b8",.85);
    line(c,`M80 ${y-20}l28 -2 9 5`,"#626f70",1);
  }
  cut(c,"M75 65V54l35 -3 13 5v11l-14 -4Z","#849a97");
  for(let i=0;i<6;i++)line(c,`M${78+i*5} 53v-11q2 -7 5 0v10`,"#627b79",1.05);
  cut(c,"M74 42l33 -7 17 5 -16 3Z","#c3c0a4");
  cut(c,"M114 66l54 -10 7 2 -55 15Z","#a1a99a");line(c,"M117 62l53 -9m-48 13v-5m11 3v-5m14 2v-5m13 2v-5","#728583",1);
  cut(c,"M73 143v-12l36 -4 11 5v11Z","#b9ad92");
}
function salon(c:Surface){
  cut(c,"M27 138V84l134 -3 11 7v49l-135 7Z",wash(c,"#d9bd98","#b38e6c"));
  cut(c,"M37 129v-37h112v37Z","#837569");
  for(let i=0;i<6;i++){
    const x=45+i*18,y=99+i%2*9;
    if(i%2===0)cut(c,`M${x-6} ${y+19}v-25l6 -6 7 5v25Z`,"#a18b6e");
    oval(c,x,y,5.4,5.4,"#eee0b6");
    line(c,`M${x-2} ${y-2}l2 2 3 -1`,"#655947",.65);
    if(i%2===0){line(c,`M${x} ${y+6}v9`,"#d5b481",.8);oval(c,x,y+15,1.75,2,"#c7a46c");}
  }
  cut(c,"M21 133l21 -6 116 -1 18 6 -16 6 -124 3Z","#c19b77");line(c,"M39 136l111 -3","#e1c6a3",1);
}
function crookedStreet(c:Surface){
  cut(c,"M15 141l34 -52 70 -32 66 39 -31 44 -92 8Z","#9fb392");
  const d="M105 72q45 9 5 18l-35 6q-14 3 14 7l40 4q21 3 -8 9l-62 9q-18 2 2 7l33 6";
  line(c,d,"#8d957a",11);line(c,d,"#e1c3a2",7.8);
  for(let i=0;i<30;i++){const x=46+i*23%104,y=91+i*17%45;
    if((i%5)<2)oval(c,x,y,2,1.4,i%2?"#cf8f8e":"#baa3aa","#a18780");}
  for(const [x,y] of [[115,68],[139,81],[35,117]]){
    cut(c,`M${x} ${y}v-12h13v12Z`,"#d7bdb0");cut(c,`M${x-2} ${y-11}l8 -6 9 6Z`,"#96867b");}
}
function undulating(c:Surface,house:boolean){
  if(house){
    cut(c,"M49 142V71q13 -9 27 -7q17 -1 26 -11q14 -13 31 -5l17 12v80Z",wash(c,"#a3c2b7","#bfa89a"));
    cut(c,"M47 72q18 -15 35 -9q19 -4 26 -17q18 -16 42 11l-1 6q-23 -18 -36 -6q-12 14 -31 14q-16 -3 -35 7Z","#79999b");
    for(let j=0;j<3;j++)for(let i=0;i<4;i++){
      const x=58+i*23,y=82+j*17-i*2;
      cut(c,`M${x} ${y+8}q-2 -12 5 -13q8 -1 7 12Z`,"#718689");
      cut(c,`M${x-3} ${y+2}q3 -4 6 -1q2 3 5 0q4 -3 7 -1l-3 7q-7 4 -13 -1Z`,"#eee0bf");
    }
  }else{
    for(let i=0;i<3;i++)cut(c,`M${29+i*48} 140v-13l8 -2v14Z`,"#b0a18c");
    const ribbon="M21 106q19 -14 42 0t42 1t40 -4q16 -9 34 -3v25q-11 -4 -29 4q-21 12 -47 4t-43 0q-23 8 -39 -1Z";
    cut(c,ribbon,"#e6d7bc");c.save();c.clip(new Path2D(ribbon));
    for(let i=0;i<115;i++){const x=18+(i*41)%166,y=101+(i*13)%37;cut(c,`M${x} ${y}l4 -2 3 4 -5 2Z`,["#96aaa4","#d59874","#859fac","#cdb35c"][i%4],"#f5e6cb",.72);}
    c.restore();
  }
}
function nineTurns(c:Surface){
  const path="M14 139l35 -12 24 1 -6 -11 28 -7 15 4 -2 -14 35 -8 18 1 -5 -9 27 -8";
  line(c,path,"#826956",5);line(c,path,"#cfb896",3);
  c.save();c.translate(0,-5);line(c,path,"#97826a",.85);c.restore();
  for(const [x,y] of [[17,138],[35,132],[52,127],[71,127],[67,117],[80,114],[96,111],[109,113],[108,101],[128,95],[145,93],[158,93],[156,84],[171,80]])line(c,`M${x} ${y+2}v-9`,"#887562",.9);
  cut(c,"M113 89l5 -4v-12h2v12l16 1v-13h2v16Z","#9a715c");
  cut(c,"M110 74q10 -4 17 -12q8 8 18 10l-4 3q-13 5 -31 -1Z","#75928a");
}
function cabinets(c:Surface){
  cut(c,"M35 142V78l119 -3 12 5v59l-119 7Z",wash(c,"#d0bfa5","#b19883"));
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
    const x=40+i*22,y=82+j*17;
    cut(c,`M${x} ${y}l19 -.5v14l-19 .7Z`,"#b8c0ac");
    line(c,`M${x+15} ${y+5}v3`,"#66776f",1.3);
  }
  cut(c,"M82 106l-11 3v17l12 -6Z","#d6cfb5");
  cut(c,"M86 115q0 -7 6 -7q7 -1 8 5l-1 3Z","#cd9b69");line(c,"M88 112l2 -3m2 3l2 -3","#e8c9a1",.9);
}
export function paintStreetDetail(c:Surface,stop:Stop){
  switch(stop[3]){
    case "圣胡斯塔升降机":lift(c);break;
    case "古董钟表铺":salon(c);break;
    case "九曲花街":crookedStreet(c);break;
    case "巴特罗之家":undulating(c,true);break;
    case "古埃尔公园彩瓷长椅":undulating(c,false);break;
    case "豫园九曲桥":nineTurns(c);break;
    case "街角面包自提柜":cabinets(c);break;
    default:return false;
  }
  return true;
}
