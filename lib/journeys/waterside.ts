import type { Stop } from "./places";
import { cut,line,oval,wash,seedOf,place,type Surface } from "./engraving";

function water(c:Surface){
  cut(c,"M9 140q29 -13 66 -9q57 4 103 -9l10 14q-36 14 -79 13q-58 5 -100 -3Z",wash(c,"#a3c4b8","#83aeb4",120,151),"#829c94");
  for(let i=0;i<21;i++){const x=16+(i*47)%152,y=135+i*13%12;line(c,`M${x} ${y}q3 1 9 -.5`,i%2?"#c8d8c4":"#759b9d",.65);}
}
function tree(c:Surface,x:number,y:number,scale:number,leaves:string,flower=false){
  place(c,x,y,scale,()=>{
    cut(c,"M-4 1l2 -20 -10 -14 3 0 9 10 3 -17 3 0 -2 19 11 -11 2 1 -13 18 1 14Z","#9b8069");
    for(const [dx,dy,r] of [[-14,-32,9],[-6,-39,12],[6,-41,11],[16,-33,10],[1,-29,12]]){
      cut(c,`M${dx-r} ${dy+2}q-2 -6 4 -8q1 -7 8 -5q7 -3 10 3q8 3 4 9q-5 6 -13 4q-9 3 -13 -3Z`,leaves,"#87927c",.55);
      for(let j=0;j<4;j++)line(c,`M${dx-r/2+j*3} ${dy-5+j%2*3}l2 -1`,flower?"#fff0d8":"#ced1a4",1.2);
    }
  });
}
function quay(c:Surface){
  cut(c,"M19 128l62 -12 9 5 -61 14Z","#c5ad8c");for(let i=0;i<5;i++){const x=26+i*12,y=129-i*2.3;line(c,`M${x} ${y}v10`,"#89755f",2.3);}
  line(c,"M25 128l62 -11","#e9d8a9",1);
}
function sail(c:Surface,x:number,y:number,s:number){
  place(c,x,y,s,()=>{
    cut(c,"M-17 -1q14 3 35 -3l-6 8 -20 1Z","#a57e65");
    cut(c,"M-13 -5L3 -32v27Z","#eee4c8");cut(c,"M6 -25l9 17 -9 2Z","#d7bb8b");line(c,"M4 -34V0","#837b69",1);
  });
}
function cottage(c:Surface,x:number,y:number,colour:string){
  cut(c,`M${x} ${y}v-14h20v14Z`,colour);cut(c,`M${x-3} ${y-13}l10 -9 15 5 -1 5Z`,"#8f8274");
  line(c,`M${x+4} ${y-3}v-6h4v6m4 0v-6h4v5`,"#748a88",1.3);
}
export function paintBanks(c:Surface,stop:Stop){
  const [,city,,name,art]=stop,seed=seedOf(name);
  if(["coast","harbor","sails","island","lake","river","lotus","boulder"].includes(art)){
    water(c);
    if(art==="harbor"||art==="sails"){
      quay(c);const n=art==="sails"?3:2;
      for(let i=0;i<n;i++)sail(c,90+i*25,134-i*3,.9-i*.12);
      if(art==="harbor")for(let i=0;i<3;i++)cottage(c,20+i*21,122-i*1.8,["#dab492","#d1bc9f","#bd9780"][(i+seed%3)%3]);
    }else if(art==="lotus"){
      for(let i=0;i<22;i++){const x=16+(i*47)%164,y=119+(i*23)%23;
        oval(c,x,y,4+i%4,1.8+i%2,"#8ea784","#788e78");line(c,`M${x} ${y}l4 -1`,"#c3c5a0");}
      for(const [x,y] of [[38,127],[72,120],[132,129],[157,118]]){
        line(c,`M${x} ${y+6}q2 -9 0 -16`,"#889877",1);
        cut(c,`M${x} ${y-8}q-9 0 -8 -7q3 0 5 3q-1 -6 3 -9q4 4 4 8q3 -4 6 -4q1 6 -10 9Z`,"#d7a7a7");}
    }else if(art==="coast"||art==="boulder"||art==="island"){
      cut(c,"M13 140q23 -12 53 -7q37 6 57 -1q34 -9 60 -6l-3 10q-35 1 -65 10q-48 9 -102 -2Z","#deca9c");
      for(let i=0;i<4;i++){const x=27+i*26+(seed%9);line(c,`M${x} ${141-i*.8}q7 -5 18 -3`,"#f4e4bf",1.5);}
      if(art==="boulder"||/天涯|礁石|棒棰/.test(name))for(let i=0;i<3;i++){
        const x=48+37*i,y=133-i*3;cut(c,`M${x-14} ${y}l3 -12 9 -15 12 5 4 13 -3 9Z`,"#b3aa92");}
      else if(/栈道|海堤|斯坦利|情侣路|环岛路/.test(name)){quay(c);line(c,"M23 120l59 -12","#897968",1.6);}
      else if(/科帕卡巴纳/.test(name))for(let i=0;i<4;i++)line(c,`M24 ${132+i*3}q12 -6 25 -1t29 -2t30 -2`,"#6d6f65",1.7);
      else {sail(c,137,123,.65);tree(c,40,137,.65,"#9eaf89");}
    }else{
      if(/拉萨|黑龙潭|漓江|金鞭溪/.test(name)){
        cut(c,"M14 128l23 -21 10 4 24 -38 11 9 11 -7 25 30 12 -10 34 28Z","#a3b6ae");
        cut(c,"M57 99l14 -26 11 9 11 -7 9 11 -11 -2 -9 9 -8 -8Z","#e5e4ce");
      }else if(/鸭川/.test(name)){for(let i=0;i<5;i++)cottage(c,23+i*28,119,"#cfb18b");quay(c);}
      else if(/清溪川|花溪/.test(name)){for(let i=0;i<8;i++)oval(c,37+i*17,135-i*.9,6.5,2.6,"#b2a998");}
      else if(/博斯普鲁斯|闽江|滇池|大稻埕/.test(name)){quay(c);sail(c,116,129,.76);}
      else {tree(c,39,133,.83,"#92a58a");tree(c,155,123,.62,"#a1afa0");}
    }
    return true;
  }
  if(["avenue","garden","blossom","terrace","meadow","palms","bamboo"].includes(art)){
    const flowers=/樱|花园|花谷|花海|牡丹/.test(name),autumn=/银杏|秋/.test(name);
    const leaf=flowers?"#d6a4a4":autumn?"#cbb269":"#9ab295";
    cut(c,"M10 143q23 -21 77 -24q53 -5 96 13l-10 12q-69 12 -163 2Z","#b4c39b");
    if(art==="terrace")for(let i=0;i<6;i++){
      line(c,`M18 ${139-i*5}q33 -20 73 -11t84 -11`,i%2?"#849d79":"#c8c297",3);}
    else if(art==="bamboo"){
      for(let i=0;i<22;i++){const x=24+i*7,y=66+(i*17)%43;line(c,`M${x} 140l5 -${140-y}`,"#7b997a",1.9);
        for(let j=0;j<3;j++)cut(c,`M${x+3} ${y+j*8}q-7 -7 -11 -6q4 5 11 6q7 -7 12 -6q-7 6 -12 6Z`,"#9bb293","#899e86",.5);}
    }else if(art==="palms"){
      for(const [x,y] of [[38,137],[71,124],[146,130]]){
        line(c,`M${x} ${y}q-8 -26 1 -48`,"#a58c6e",4);
        for(let j=-2;j<=2;j++)cut(c,`M${x+1} ${y-48}q${j*7} -13 ${j*13+1} 4q${-j*8} -9 ${-j*13-1} -4Z`,"#8fa98a");}
    }else if(/向日葵|香草|草莓/.test(name)){
      for(let j=0;j<3;j++)for(let i=0;i<6;i++){
        const x=31+i*23+j*2,y=127+j*5-i*.6;
        line(c,`M${x} ${y}l-1 -13m0 4l-4 -4m4 6l5 -5`,"#768f70",1.4);
        oval(c,x-1,y-14,/向日葵/.test(name)?4:2.5,3.2,/草莓/.test(name)?"#bb7167":/香草/.test(name)?"#8ca987":"#d1ab53");
      }
    }else{
      cut(c,"M61 145q52 -20 63 -33l7 2q-8 17 -46 33Z","#dcceab");
      for(let i=0;i<5;i++){const x=25+i*31,y=134-(i%3)*6;tree(c,x,y,.65+(seed%7+i*5)%9/15,leaf,flowers);}
    }
    return true;
  }
  return false;
}
