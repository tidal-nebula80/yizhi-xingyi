import type { DrawPiece } from "./workshopPaper";
const snow="#f8f1df", blue="#abc5d2", rose="#d49999", pine="#98b3a1", timber="#c8a584", violet="#9e95b3";
const observatory:DrawPiece=(p,t)=>{
  p.line("M96 119l-28 47 M96 119l30 45 M96 119l-1 53",3.5,timber);
  p.oval(96,119,9,5,violet);
  p.at(96,105,()=>{
    const dx=35-9*t,dy=-13-19*t;
    p.path(`M${-dx} ${-dy-6} L${dx} ${dy-8} l6 15 L${-dx+4} ${-dy+5}Z`,blue);
    p.line(`M${dx} ${dy-9}l7 16`,4,timber);
    p.line(`M${-dx} ${-dy}l-9 4`,4);p.rect(-4,3,9,13,timber);
  });
  const stars=[[98,58],[120,49],[138,55],[151,34],[166,40]];
  stars.forEach(([x,y],i)=>{if(i && t>i*.18)p.line(`M${stars[i-1][0]} ${stars[i-1][1]}L${x} ${y}`,.7,violet);p.star(x,y,2.5+i%2);});
};
const kitefield:DrawPiece=(p,t)=>{
  const x=109+25*t,y=91-39*t;
  p.line(`M62 153 Q${93+18*t} 145 ${x} ${y+9}`,1);
  p.at(x,y,()=>{
    p.path("M0 -10L-22 -16 -14 1 -4 5 -8 17 0 11 9 16 6 4 17 -2 23 -18Z",rose);
    p.path("M0 -9l-20 -6 14 14Z",blue);p.path("M1 -9l20 -7 -15 14Z",blue);
    p.line("M0 -10v20 M-4 7q-8 17 -17 19t-13 18 M5 8q2 11 9 18t6 15");
    p.oval(0,-7,2,2,snow);
  });
  p.at(60,155,()=>{p.path("M-13 -5l20 -9 4 9 -20 10Z",timber);for(let i=0;i<5;i++)p.line(`M${-8+i*3} ${-6-i} l4 9`,1,snow);});
  p.line("M33 161l4 -12 2 11 6 -7 M146 160l3 -12 3 9 5 -8",1.2,pine);
};
const canal:DrawPiece=(p,t)=>{
  for(let i=0;i<6;i++)p.line(`M${26+i*19} ${150+i%3*5}q7 3 15 0`,1,blue);
  p.at(46+t*105,143-6*Math.sin(Math.PI*t),()=>{
    p.path("M-20 -4q19 5 42 -3l-10 12 -24 1Z",timber);
    p.path("M-9 -4q1 -16 13 -14q9 0 9 14Z",pine);p.line("M-4 -4q1 -12 6 -13",1);
    p.line("M10 -7l14 12",1.6);
  });
  p.path("M19 124 Q90 60 177 108 L178 123 Q166 120 158 118 L155 140 135 142 Q140 110 112 105 Q77 96 66 144 L46 149 46 125 20 138Z","#cec3b3");
  p.line("M20 127q74 -65 155 -16 M40 116v9 M64 101l4 9 M92 91l1 10 M120 92l-2 10 M149 100l-3 8",1);
  for(let i=0;i<7;i++){const x=24+i*23,y=115-27*Math.sin(i*Math.PI/6)-i*2;p.rect(x,y-12,3,14,timber);}
  p.line("M25 104q72 -56 138 -12",2,timber);
};
const gondola:DrawPiece=(p,t)=>{
  p.path("M37 152l9 -85 8 -1 8 85 -8 -1 -5 -58 -5 58Z",blue);
  p.line("M36 69l33 -6 M43 121l13 11 M43 135l13 -13",2);
  p.line("M17 96L179 43 M18 99L180 46",1.2);
  p.at(63+83*t,80-27*t,()=>{
    p.oval(0,0,4,3,timber);p.line("M0 2v13l6 4",2);
    p.path("M-14 20q16 -5 34 -2l4 28q-18 8 -38 5Z",rose);
    p.path("M-10 23l12 -2 1 15 -13 2Z",blue);p.path("M6 21l11 -1 2 14 -12 2Z",blue);
    p.line("M-11 43l30 -5");p.label("02",4,46,5);
  });
};
const snowcabin:DrawPiece=(p,t)=>{
  p.path("M30 145l7 -47 41 -25 62 14 8 58 -65 15Z",timber);
  for(let i=0;i<6;i++)p.line(`M37 ${105+i*7}l43 10 63 -13`,.8);
  p.rect(115,56,11,30,"#b98982");
  p.path("M21 102l34 -48 64 4 36 38 -75 17 -28 -36 -18 31Z",snow);
  p.line("M52 63l30 40 61 -10",1,blue);
  p.path("M90 151v-31l17 -4 2 31Z","#ae8d77");
  const glow=`hsl(${196-154*t} ${25+55*t}% 77%)`;
  p.rect(45,113,19,18,glow);p.rect(117,109,17,17,glow);p.line("M54 113v18 M45 122h19 M125 109v17 M117 118h17");
  for(let i=0;i<3;i++){if(t>(i+.1)/4)p.line(`M${120+i*2} ${52-i*8}q${-8+i} -5 0 -10`,1.5,blue);}
  p.path("M27 150q9 -8 22 -3t28 3l10 9 -48 -1Z",snow);
};
const carousel:DrawPiece=(p,t)=>{
  p.oval(99,154,61,11,timber);p.oval(99,150,62,10,snow);p.rect(96,68,6,81,timber);
  const angle=t*Math.PI*2;
  const horses=[0,Math.PI].map((phase,i)=>({x:99+39*Math.cos(angle+phase),z:Math.sin(angle+phase),i})).sort((a,b)=>a.z-b.z);
  for(const {x,z,i} of horses)p.at(x,119+6*z-4*Math.sin(2*angle),()=>{
    p.line("M0 -48v77",1.6,timber);
    p.path("M-18 -6l6 3q8 -6 15 -2l7 -12 6 -2 1 5 5 4 -1 4 -7 -1 -4 10 -6 2 -1 11 -4 1 -1 -11 -7 1 -7 8 -3 -1 4 -12 -6 -3Z",i?blue:snow);
    p.path("M-9 -5l12 -1 -1 6 -9 1Z",rose);p.line("M11 -13l-4 8",1.3);
  });
  p.path("M32 74 Q59 66 97 42 Q130 62 165 72 L161 81 38 84Z",rose);
  for(let i=0;i<3;i++)p.path(`M98 44 Q${81+i*14} 66 ${51+i*34} 77 l15 -1Z`,snow);
  p.line("M99 43V31l13 3 -11 4");for(let i=0;i<10;i++)p.oval(41+i*13,80-i*.2,1.8,1.8,"#ebca8c");
};
export const travelPaper={observatory,kitefield,canal,gondola,snowcabin,carousel};
