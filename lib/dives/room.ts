import type { Sketch } from "../sketch";
import { paperPen } from "../paperPen";
import { dives,type DiveId } from "./catalog";
import { crag, fish, kelp, reef } from "./pieces";

const colors = {
  reef:["#a8d7ce","#64acae","#d6c9a8"], stone:["#b5d9d4","#76acb6","#9caeaa"],
  cavern:["#96b6bd","#607e96","#b5aa9a"], open:["#add6d7","#709fb1","#aebdb6"],
  forest:["#c2d5b9","#8daea0","#b1b8a0"], wreck:["#aac9c9","#769ca2","#aa9d92"],
};
export function diveBackdrop(ctx:CanvasRenderingContext2D,id:DiveId,right:boolean) {
  const habitat=dives[id].habitat,[surface,deep,bed]=colors[habitat], p=paperPen(ctx);
  const grad=ctx.createLinearGradient(0,0,0,200);grad.addColorStop(0,surface);grad.addColorStop(1,deep);
  ctx.fillStyle=grad;ctx.fillRect(0,0,200,200);
  for(let i=0;i<3;i++){const x=i*68+(right?4:24);p.line(`M${x} -3l-43 119 58-119`,1.3,"#eff8db60");}
  if(habitat==="cavern"){
    p.path("M-5-3h210v32l-25-3-19 18-21-19-21-7-27 21-16-16-19-3-33 30-10-19-19 11Z",bed);
    for(let i=0;i<7;i++){const x=i*33+8;p.path(`M${x} 23l8 -4 -6 ${13+i%3*9}Z`,bed);}
  }
  const ridge=right?"M-4 148l30-8 22 8 36-25 34 8 28-29 31 16 28-12v98H-4Z":"M-4 105l32 17 20-6 28 24 30-10 33 23 32-19 33 14v56H-4Z";
  p.path(ridge,bed);
  if(habitat==="forest"){for(let i=0;i<4;i++)kelp(p,17+i*52,170+i%2*10,66+i%3*18,right?10:-12,"#95a67d");}
  else if(habitat==="reef"){for(let i=0;i<4;i++)reef(p,9+i*55,169+(i%2)*14,.68+(i%2)*.34,["#c0968a","#9db0a1","#d4b28e"][i%3]);}
  else if(habitat==="wreck"){
    p.path("M-4 177l46-32 19 2 45-14-19 23-38 14-50 17Z","#a98d7e");
    for(let i=0;i<4;i++)p.line(`M${12+i*16} ${170-i*5}l-6 -20`,2.5,"#92796e");
  } else {for(let i=0;i<3;i++)crag(p,i*75-15,184-i%2*14,48+i*6,(habitat==="stone"?62:31)+i*4,bed);}
  if(id==="dive-sipadan"){
    const edge=right?147:26;
    p.path(`M${edge} 195l-9-53 12-29 1-27 21-4 5 31 16 22 17 58Z`,"#819d99");
    for(let i=0;i<4;i++)p.line(`M${edge+8} ${104+i*17}l12-5 8 3`,1.2,"#ced0ad");
    reef(p,edge+17,95,.62,"#d5a58b");
  }else if(id==="dive-moalboal"){
    p.path(right?"M-6 202l20-36 45-12 30-28 47-5 19-44 49-9v137Z":"M-5 83l38 13 14 29 32 8 26 31 38 13 15 25H-5Z","#8caea2");
    for(let i=0;i<32;i++){const x=i%8*9+(right?100:23),y=Math.floor(i/8)*4+75+Math.sin(i%8*.6)*8;fish(p,x,y,2.8,-.25,"#c9dcd8");}
  }else if(id==="dive-darwin"){
    const x=right?128:25;
    p.path(`M${x} 117l6-41 13-16 12 4 2 50Z M${x+37} 115l-2-36 10-13 9 10 5 37Z`,"#8d9ba4");
    p.line(`M${x-12} 117q22-4 44-1t45-2`,1.4,"#e8e8d1");
  }else if(id==="dive-manta"){
    for(let i=0;i<3;i++){crag(p,8+i*62,166-i%2*13,57,38+i%2*13,"#8cad9e");fish(p,47+i*52,131-i%2*10,3,-.55,"#e8c878");}
  }else if(id==="dive-yonaguni"){
    for(let i=0;i<3;i++){const x=(right?75:0)+i*12,y=160-i*13;p.path(`M${x} ${y}l22-12 67-2-16 14v6l-73 1Z`,"#9fafa4");}
  }else if(id==="dive-silfra"){
    for(let i=0;i<4;i++){const x=(right?99:0)+i*29;crag(p,x,155,33,49+i%3*13,"#81999b");}
  }else if(id==="dive-dosojos"){
    const x=right?62:133;p.oval(x,20,19,6,"#d8e6d3");p.path(`M${x-12} 22l24-2-22 98-30 6Z`,"#def4e360");
  }else if(id==="dive-bluehole"){
    for(let i=0;i<4;i++){const x=i*58-6;p.path(`M${x} 90l18-6 12 1-13 53Z`,"#a2a59c");}
  }else if(id==="dive-codhole"){
    for(let i=0;i<4;i++){const x=21+i*53,y=126+i%2*8;p.rect(x-2,y,4,11,bed);p.oval(x,y,16,3.8,"#c3a493");}
  }
  if(habitat==="reef")for(let i=0;i<8;i++)fish(p,22+i*12+(right?25:0),65+Math.sin(i)*6-i*.8,2.4+i%3,.12,"#d1e2d7");
  for(let i=0;i<13;i++){const x=(i*67+11)%200,y=164+(i*17)%36;p.line(`M${x} ${y}q7-3 15-2`,.8,"#f2e7cb");}
}
export function diveWall(s:Sketch,id:DiveId,right:boolean){s.illustrate(c=>diveBackdrop(c,id,right));}
export function diveFloor(s:Sketch,id:DiveId){
  const habitat=dives[id].habitat;
  s.washAll(colors[habitat][2]);
  for(let i=0;i<34;i++){
    const x=s.r(),y=s.r();
    if(habitat==="stone" || habitat==="wreck")s.shape([[x,y],[x+.014,y-.014],[x+.044,y-.008],[x+.040,y+.006]],"#a0a9a0",{w:.7});
    else s.stroke([[x,y],[x+.028,y-.008],[x+.055,y-.006],[x+.073,y-.013]],{w:1.2,alpha:.4});
  }
}
