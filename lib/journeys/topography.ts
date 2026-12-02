import type { Stop } from "./places";
import { cut,line,oval,place,seedOf,stipple,wash,type Surface } from "./engraving";

function rock(c:Surface,d:string,seed:number,sand=false,snow=false){
  cut(c,d,wash(c,sand?"#ecd49d":snow?"#f2f1e2":"#d2d1af",sand?"#b88159":snow?"#879fa8":"#85988d"));
  stipple(c,d,seed,sand?"#b99067":"#7b8a83",310);
  c.save();c.clip(new Path2D(d),"evenodd");
  for(let i=0;i<16;i++){
    const x=(seed%13)+i*12,y=48+(i*29+seed%31)%73;
    line(c,`M${x} ${y}l-3 9 2 4 -8 19m6 -15l4 -2`,sand?"#b6936b":"#82938b",.76);
  }
  c.restore();
}
export function pine(c:Surface,x:number,y:number,scale:number){
  place(c,x,y,scale,()=>{
    cut(c,"M-6 2Q3 -9 -2 -23Q-6 -33 0 -43l4 -6 -1 8Q1 -32 5 -24Q11 -7 2 3Z","#937960");
    const branches=[[-1,-32,-26,-38], [2,-24,36,-32], [1,-40,15,-52], [4,-18,24,-22]];
    for(const [a,b,x,y] of branches){
      line(c,`M${a} ${b}Q${x*.6} ${b+1} ${x} ${y}`,"#685f4c",2.4);
      cut(c,`M${x-15} ${y+1}q3 -6 8 -5q2 -6 9 -3q4 -4 9 0q6 -1 9 4q-12 3 -35 4Z`,"#719181","#626f60");
      line(c,`M${x-10} ${y-1}l9 -2 8 .1 7 -1`,"#a4b797",.9);
    }
  });
}
function peak(c:Surface,stop:Stop){
  const [,city,,name,art]=stop, seed=seedOf(name);
  if(name==="天门山天门洞"){
    const d="M10 144l16 -33 14 -11 8 -20 11 4 9 -26 11 5 16 -14 10 5 6 -4 11 10 6 -1 9 25 12 6 8 23 25 29Z M82 141q6 -15 5 -32q1 -17 12 -23q10 3 12 22l6 33Z";
    rock(c,d,seed);
    for(let i=0;i<13;i++){const w=8+i*1.1;line(c,`M${100-w} ${121+i*1.8}h${2*w}`,"#aa957b",.9);}
    pine(c,25,142,.31);pine(c,150,139,.32);return;
  }
  if(name==="迎客松"){
    rock(c,"M13 144l17 -21 19 -3 9 -10 18 2 15 -13 14 9 10 1 11 15 24 7 28 12Z",seed);
    pine(c,85,112,1.56);return;
  }
  if(name==="龙门石窟"){
    const d="M12 142l6 -44 11 -10 2 -13 24 -5 19 4 20 -10 15 4 21 -10 14 4 18 -1 12 16 10 67Z";
    rock(c,d,seed,true);
    for(const [x,y,s] of [[45,110,.48],[63,115,.7],[101,118,1.45],[136,116,.83],[157,106,.48]]){
      place(c,x,y,s,()=>{
        cut(c,"M-11 0v-15q9 -26 20 -3l3 18Z","#897d65");
        cut(c,"M-8 0l1 -9 4 -6 6 1 4 5 2 9Z","#d6bc8c");oval(c,0,-18,4,5,"#dbbf92");
        line(c,"M-7 -4q6 -3 13 0m-9 -10l4 4 4 -2","#98866a",.8);
      });
    }
    return;
  }
  const karst=art==="karst"||city==="张家界";
  const snow=art==="ice"||/雪|冰|玉龙/.test(name);
  if(karst){
    for(let i=0;i<8;i++){
      const x=12+i*21,y=52+(seed%27+i*37)%57,w=13+i%3*3;
      const d=`M${x-6} 143l5 -22 1 -12 4 -4 2 -${104-y} 5 -4 4 2 4 -2 5 6 2 ${105-y} 4 10 3 24Z`;
      rock(c,d,seed+i);pine(c,x+w-2,y+7,.18+i%3*.02);
    }
    if(name==="百龙天梯"){cut(c,"M87 139l-1 -85 6 -3 1 88Z","#a7bcc0");line(c,"M89 54v81","#f6e5cb",1);}
    return;
  }
  if(art==="desert"||art==="dune"){
    cut(c,"M9 135Q52 116 79 75Q88 68 96 77Q118 107 188 130L188 145H9Z",wash(c,"#f0d7a4","#bc8866"));
    cut(c,"M84 76Q71 108 44 131Q90 115 131 131Q101 106 84 76Z","#dbb786");
    for(let j=0;j<12;j++)line(c,`M${79-j*3.3} ${86+j*3.6}q-8 10 -24 17`,"#bb926b",.65);
    if(art==="dune"){cut(c,"M62 137q34 -24 73 -12q-23 -1 -43 10q-16 7 -30 2Z","#82ada8");pine(c,142,132,.3);}
    else rock(c,name.includes("玉门")?"M95 133l4 -38 21 -6 26 6 -1 38Z M113 133v-15q5 -7 9 0v15Z":"M95 135l7 -26 5 -8 6 -16 17 2 9 27 9 19Z",seed,true);
    return;
  }
  const tip=62+seed%74,top=snow?43:67+(seed%17);
  rock(c,`M10 143l12 -19 13 -4 13 -18 13 6 15 -20 13 9 12 -22 14 12 19 -23 12 8 6 -8 13 24 10 4 14 47Z`,seed,false,snow);
  const d=`M13 146L${tip-29} 103l11 -2 9 -19 9 -${81-top} 5 7 8 -3 12 27 12 -4 14 15 13 -7 18 26Z`;
  rock(c,d,seed+31,false,snow);
  if(snow)cut(c,`M${tip} ${top}l6 8 7 -3 9 23 -10 -8 -4 4 -8 -9 -11 12Z`,"#f6f1db","#c6cec3");
  else {pine(c,30,142,.51);pine(c,151,143,.41);}
  if(name==="西山龙门")cut(c,"M98 125v-20h21v20h-5v-10q-5 -7 -10 1v10Z","#d3bda1");
}
const groups=new Set(["cliff","mountain","summit","karst","dune","desert","hill","ice"]);
export function paintTerrain(c:Surface,stop:Stop){
  if(!groups.has(stop[4]))return false;
  peak(c,stop);return true;
}
