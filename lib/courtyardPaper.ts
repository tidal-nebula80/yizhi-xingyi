import type { DrawPiece } from "./workshopPaper";

const rose="#e5a5a8", mint="#a8c8b7", ivory="#fff0d1", wood="#d5ac80", blue="#a9c8d3", leaf="#81a687";
const gelato:DrawPiece=(p,t)=>{
  p.oval(63,157,12,12,ivory);p.oval(63,157,5,5,mint);p.line("M139 153v14h8",2.4);
  p.rect(43,109,99,43,mint);p.path("M40 109l13 -9h93l-4 9Z",ivory);
  p.line("M48 108V71 M135 105V64",2.5,wood);
  p.path("M35 70l12 -18 86 -6 16 16Z",ivory);
  for(let i=0;i<5;i++)p.path(`M${42+i*20} ${60-i} l6 -9 9 -.6 -3 14 -16 1Z`,rose);
  p.path("M35 70l114 -8v8q-5 8 -12 1q-7 7 -14 1q-7 8 -14 1q-7 8 -14 1q-7 7 -14 1q-7 7 -14 1q-7 7 -14 1q-9 6 -18 0Z",ivory);
  p.label("GELATO",86,138,10);p.line("M60 142h52",.6);
  p.path("M103 92l8 22 8 -23Z",wood);p.line("M107 96l7 8 M116 95l-7 10",.8);
  p.oval(111,91,9,7,"#edd29b");
  p.oval(74+37*t,96-13*t-19*Math.sin(Math.PI*t),9,7,rose);
  p.rect(49,99,39,5,blue);
};
const ramen:DrawPiece=(p,t)=>{
  p.path("M29 152l75 -20 66 14 -77 23Z",wood);p.line("M39 158v15 M157 151v13",2.6);
  p.line("M38 148V52 M155 143V45 M30 52l132 -8",3,wood);
  for(let i=0;i<4;i++)p.path(`M${43+i*26} ${53-i*2} l25 -2 -1 28 q-12 5 -24 1Z`,i%2?"#bc8079":"#ce9286");
  p.label("麺",80,70,11);
  p.path("M57 124q7 32 37 30q26 -2 33 -30Z",ivory);p.oval(92,124,35,10,"#c98e67");
  p.oval(76,122,8,5,ivory);p.oval(77,122,4,2.6,"#e2b166");p.rect(103,112,9,10,"#87987b");
  const y=114-29*t;
  for(let i=0;i<5;i++)p.line(`M${86+i*2} ${y} C${79+i*3} ${y+9} ${99+i} 115 ${88+i*2} 124`,1.4,"#f7d496");
  p.line(`M83 ${y+1} l42 -18 M85 ${y+4} l43 -17`,1.9);
  p.oval(148,90,8,13,rose);p.line("M148 77V64 M144 85h8 M144 94h8");
};
const teahouse:DrawPiece=(p,t)=>{
  p.path("M29 141l93 -20 47 17 -90 23Z",wood);
  for(let i=0;i<9;i++)p.line(`M${42+i*8} ${141-i*1.6} l37 12`,.7);
  p.at(78,121-t*9,()=>{
    p.oval(-16,-9,10,11,wood);p.oval(-16,-9,6.5,7,ivory);
    p.path(`M11 -12 Q24 -10 28 ${-23+14*t} L33 ${-23+14*t} Q27 -2 15 1Z`,wood);
    p.oval(0,-6,20,14,"#bc876f");p.oval(0,-18,13,3,wood);p.oval(0,-22,3,2.5,wood);
    p.line("M-9 -3q9 5 19 0",1,ivory);
  });
  if(t>.12&&t<.98)p.line(`M110 ${98+t*5}q7 4 8 27`,1.8,"#cfad74");
  for(const [x,y] of [[119,134],[99,146]]){
    p.oval(x,y,10,3,mint);p.path(`M${x-7} ${y-7}q0 9 7 9t7 -9Z`,ivory);
    p.oval(x,y-7,7,2,t>.5?"#d5a762":"#ebe3c9");
  }
};
const glasshouse:DrawPiece=(p,t)=>{
  p.path("M57 127l6 32q16 8 33 -1l6 -31Z","#ce9980");p.oval(80,127,23,5,wood);
  p.line("M80 127q4 -24 0 -44",2,leaf);
  p.path("M81 114q-20 1 -23 -16q14 -1 23 16Z",mint);
  p.path("M82 105q18 -3 20 -17q-16 2 -20 17Z",leaf);
  for(let i=0;i<7;i++){
    const a=i*Math.PI*2/7;
    p.oval(81+Math.cos(a)*(2+9*t),83+Math.sin(a)*(2+7*t),3+3*t,4.5,rose);
  }
  p.oval(81,83,2+2*t,2+t,wood);
  const lift=Math.sin(Math.PI*t);
  p.at(133,121-20*lift,()=>{
    p.oval(14,-9,9,10,mint);p.oval(14,-9,5,6,ivory);
    p.path("M-13 -12l-15 -9 -4 3 16 21 27 -3 3 -18Z",blue);
    p.oval(0,-16,12,3,mint);p.line("M-8 -8l2 13 M-4 -9l2 13");
    if(lift>.15)for(let i=0;i<5;i++)p.line(`M${-32-i*3} ${-14+i*3} l-2 4`,1.2,"#86aeb9");
  });
  p.line("M103 147l5 -19",1.5);p.rect(102,124,17,7,ivory);p.label("IRIS",110,129,4);
};
const camp:DrawPiece=(p,t)=>{
  p.path("M28 145l38 -64 48 4 32 60 -74 17Z","#dbbc8f");
  p.path("M28 145l38 -64 6 81Z","#efcf9f");p.path("M43 147l22 -47 6 54Z","#847883");
  p.line("M66 80l-43 76 M114 85l39 67 M51 132l13 -29 M81 145l44 -10",1.1);
  p.line("M21 151l-2 8 M151 147l4 8",2.2);
  p.at(138,141,()=>{
    if(t>.05){p.oval(0,-9,12+8*t,16+7*t,`rgba(249,207,113,${.35*t})`);}
    p.line("M-8 -19q-2 -24 8 -23q11 0 8 23",1.8);
    p.path("M-7 -22q7 -5 14 0l3 23q-10 4 -20 0Z",t>.4?"#f4cf81":blue);
    p.rect(-11,0,22,5,mint);p.rect(-9,-24,18,4,mint);p.line("M-7 -19l13 17 M7 -19l-13 17",1);
    if(t>.4)p.path("M-3 -3q-2 -6 4 -13q4 7 2 12Z",ivory);
  });
};
const beacon:DrawPiece=(p,t)=>{
  if(t>.01)p.path(`M100 66 L${106+68*t} ${59-17*t} L${113+67*t} ${74+14*t}Z`,"#f8e6ac");
  p.path("M27 161l22 -17 24 4 18 -12 36 9 18 -5 19 16 -83 15Z","#b5b6ae");
  p.path("M74 151l12 -79 24 -1 15 78q-24 11 -51 2Z",ivory);
  p.path("M81 111l5 -20 28 -2 4 20q-19 7 -37 2Z","#cb9186");
  p.rect(85,53,26,22,blue);p.line("M92 54v18 M104 54v18");p.oval(98,63,4,6,"#f1cc82");
  p.path("M80 54l18 -14 19 13Z","#b27973");p.line("M98 40v-5",1.7);
  p.rect(80,74,37,4,wood);p.line("M80 74v-8h37v8 M86 66v8 M111 66v8");
  p.path("M94 150v-14q4 -8 9 -2v17Z",wood);p.rect(94,119,5,7,blue);
  p.line("M28 168q13 -6 24 -1m85 -4q13 -5 24 -1",1.2);
};
export const courtyardPaper={gelato,ramen,teahouse,glasshouse,camp,beacon};
