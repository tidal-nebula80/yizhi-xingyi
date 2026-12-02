import type { Sketch, Pt } from "./sketch";
import type { NewEdition } from "./newDateEditions";

const milk="#fbefd6", oak="#d6b18f", sage="#b5caba", sky="#cbdfe7", rose="#dbaba8", mauve="#c2b6cb";
type Wall=(s:Sketch,right:boolean)=>void;
function windowFrame(s:Sketch,color:string=sky){
  s.box(.11,.20,.78,.49,milk);s.box(.135,.225,.73,.44,color);
  s.line(.5,.22,.5,.67);s.line(.13,.42,.86,.42);s.box(.08,.69,.84,.025,oak);
}
function shelf(s:Sketch,y:number){s.box(.085,y,.83,.025,oak);}
function poster(s:Sketch,word:string,fill:string){
  s.box(.23,.19,.54,.44,oak);s.box(.25,.21,.50,.40,fill);s.text(word,.5,.35,.074,{align:"center"});
  s.line(.32,.41,.68,.41);s.line(.36,.46,.64,.46,{w:1.2});s.line(.39,.50,.61,.50,{w:1});
}
function mountains(s:Sketch,right:boolean,top:string,base:string){
  const d=right?.085:0;
  s.shape([[0,.64+d],[.15,.43],[.32,.54-d],[.55,.25+d],[.77,.48],[.91,.37-d],[1,.47],[1,1],[0,1]],top);
  s.shape([[0,.77],[.23,.57+d],[.42,.69],[.72,.46+d],[1,.64],[1,1],[0,1]],base);
}
function trees(s:Sketch,right:boolean,snow=false){
  for(let i=0;i<5;i++){const x=.06+i*.22,y=.78+(i%2)*.10,h=.19+(i+(right?1:0))%3*.045;
    s.box(x-.008,y-.05,.016,.09,oak);s.shape([[x,y-h],[x-.07,y-.09],[x-.04,y-.10],[x-.10,y],[x+.10,y],[x+.04,y-.10],[x+.07,y-.09]],snow?"#cedcd4":"#a5bdad");
    if(snow)s.stroke([[x-.04,y-h+.085],[x,y-h],[x+.045,y-h+.085]],{w:3});
  }
}
function clouds(s:Sketch){for(const [x,y,w] of [[.24,.22,.10],[.68,.14,.085]])s.blob(x,y,w,.026,milk);}
function bulbString(s:Sketch){s.stroke([[0,.19],[.23,.25],[.52,.28],[.77,.25],[1,.17]]);for(let i=0;i<7;i++){const x=.06+i*.145,y=.2+.08*Math.sin(Math.PI*x);s.line(x,y,x,y+.04);s.blob(x,y+.05,.014,.021,milk);}}
const walls:Record<NewEdition,Wall>={
  bakery(s,right){
    s.washAll("#f2dcc7");if(!right){windowFrame(s);for(let i=0;i<8;i++)s.box(.09+i*.103,.16,.103,.115,i%2?milk:rose);}
    else{for(const y of [.44,.70]){for(let i=0;i<4;i++){const x=.19+i*.20;s.blob(x,y-.064,.077,.05,"#dcb38a");for(let j=0;j<3;j++)s.line(x-.044+j*.029,y-.075,x-.027+j*.029,y-.048,{w:1.5});}shelf(s,y);}}
  },
  florist(s,right){
    s.washAll("#dde6d8");if(!right)windowFrame(s,"#d7e7d3");else{s.line(.10,.21,.9,.21);for(let i=0;i<4;i++){const x=.21+i*.19;s.line(x,.21,x,.38);for(let j=0;j<3;j++)s.blob(x+(j-1)*.026,.4+j%2*.025,.035,.042,[rose,mauve,oak][i%3]);}}
    for(let i=0;i<4;i++){const x=i*.23+.13;s.box(x-.05,.74,.10,.10,oak);s.line(x,.74,x+.02,.61);s.blob(x+.02,.6,.06,.04,i%2?sage:rose);}
  },
  records(s,right){
    s.washAll("#decfce");if(right){poster(s,"33 RPM",milk);s.blob(.50,.52,.067,.067,"#898393");s.circle(.50,.52,.024);}
    else for(const y of [.43,.72]){for(let i=0;i<4;i++){const x=.10+i*.20;s.box(x,y-.18,.16,.18,[sage,mauve,rose,milk][i]);s.blob(x+.08,y-.09,.055,.055,i%2?milk:"#a7b4bd");s.circle(x+.08,y-.09,.013);}shelf(s,y);}
  },
  pottery(s,right){
    s.washAll("#e1d9c9");if(!right)windowFrame(s);
    else for(const y of [.45,.72]){for(let i=0;i<4;i++){const x=.18+i*.21,h=.08+(i%2)*.05;s.blob(x,y-.06,.067,h,[sage,rose,oak,milk][i]);s.box(x-.034,y-.10-h*.5,.068,.05,[sage,rose,oak,milk][i]);}shelf(s,y);}
  },
  postoffice(s,right){
    s.washAll("#e6dbc4");if(right){poster(s,"POST",sage);s.blob(.50,.50,.08,.061,milk);s.text("郵",.5,.52,.065,{align:"center"});}
    else for(let j=0;j<3;j++)for(let i=0;i<4;i++){const x=.09+i*.207,y=.2+j*.17;s.box(x,y,.20,.16,oak);s.box(x+.018,y+.024,.164,.112,"#e3d0b7");s.box(x+.07,y+.083,.068,.026,milk);}
  },
  darkroom(s,right){
    s.washAll(right?"#cfb0b3":"#d4b6b7");s.stroke([[0,.29],[.43,.35],[1,.26]]);
    for(let i=0;i<3;i++){const x=.10+i*.30,y=.30+i%2*.036;s.box(x,y,.18,.24,milk);s.box(x+.015,y+.024,.15,.158,"#a8a2ae");s.shape([[x+.016,y+.18],[x+.07,y+.10],[x+.10,y+.14],[x+.16,y+.07],[x+.164,y+.18]],"#898696");s.box(x+.075,y-.018,.016,.05,oak);}
    if(right){s.box(.14,.71,.7,.035,oak);for(let i=0;i<3;i++)s.box(.20+i*.16,.60,.08,.105,mauve);}
  },
  sewing(s,right){
    s.washAll("#e9dbd8");if(!right){windowFrame(s);s.shape([[.11,.20],[.28,.20],[.20,.57],[.13,.67]],rose);}
    else for(const y of [.47,.74]){for(let i=0;i<5;i++){const x=.13+i*.15;s.box(x,y-.16,.09,.15,[rose,sage,mauve,oak,milk][i]);for(let j=0;j<4;j++)s.line(x,y-.13+j*.026,x+.09,y-.14+j*.026,{w:1});s.box(x-.01,y-.17,.11,.018,oak);}shelf(s,y);}
  },
  gelato(s,right){s.washAll("#f3dcd2");if(right)poster(s,"GELATI",milk);else{windowFrame(s);for(let i=0;i<7;i++)s.box(.07+i*.124,.13,.122,.15,i%2?milk:sage);}s.box(0,.81,1,.19,"#d5dfce");},
  ramen(s,right){s.washAll("#ddc8b8");if(right){for(let i=0;i<4;i++){const x=.14+i*.19;s.box(x,.23,.13,.39,milk);s.text(["麺","醤","塩","茶"][i],x+.065,.43,.095,{align:"center"});}}else{for(let i=0;i<3;i++){const x=.19+i*.29;s.line(x,0,x,.23);s.blob(x,.35,.081,.12,rose);s.line(x-.06,.29,x+.06,.29);s.line(x-.06,.40,x+.06,.40);}}s.box(0,.76,1,.24,oak);},
  teahouse(s,right){s.washAll("#e2e5cf");if(right){for(let i=0;i<6;i++)s.line(i*.18,.20,i*.18,.80);for(let j=0;j<3;j++)s.line(0,.22+j*.20,1,.22+j*.20,{w:1.2});}else for(let i=0;i<6;i++){const x=i*.19;s.line(x,.85,x+.06,.12,{w:4});for(let j=0;j<4;j++)s.shape([[x+.03,.28+j*.12],[x+.12,.22+j*.12],[x+.08,.29+j*.12]],sage);}},
  glasshouse(s,right){s.washAll("#dcebe4");for(let i=0;i<5;i++){s.line(i*.23,0,i*.23+.14,.25);s.line(i*.23+.14,.25,i*.23+.14,.81);}s.line(0,.25,1,.25);s.line(0,.50,1,.50);for(let i=0;i<7;i++){const x=i*.15+.04,y=.67+i%3*.05;s.line(x,.87,x,y-.06);s.blob(x-.018,y,.045,.031,sage);s.blob(x+.03,y-.055,.04,.03,right?rose:"#b9cbaa");}},
  camp(s,right){s.washAll("#d8dfea");mountains(s,right,"#c0cbd1","#c0d3be");trees(s,right);if(!right)bulbString(s);},
  beacon(s,right){s.washAll("#dce5e9");clouds(s);s.box(0,.62,1,.38,"#b4d3d6");if(right)s.shape([[.51,.64],[.72,.53],[.87,.57],[1,.48],[1,.64]],"#bec3b4");else s.shape([[.29,.64],[.38,.46],[.38,.64]],milk);for(let i=0;i<14;i++){const x=s.r(),y=.68+s.r()*.27;s.line(x,y,x+.06,y-.004,{w:1.3});}},
  observatory(s,right){s.washAll("#b9bfd9");for(let i=0;i<26;i++){const x=s.r(),y=.08+s.r()*.48;s.blob(x,y,.005+i%3*.002,.005+i%3*.002,milk);}if(right)s.blob(.64,.27,.066,.066,milk);mountains(s,right,"#adb4c8","#a1afbc");},
  kitefield(s,right){s.washAll("#d5e8e8");clouds(s);s.shape([[0,.73],[.26,.60],[.55,.69],[.79,.52],[1,.58],[1,1],[0,1]],"#cbd9b5");if(right){for(let i=0;i<8;i++)s.box(i*.14,.68,.025,.14,oak);s.line(0,.71,1,.71);}},
  canal(s,right){s.washAll("#d8e5e4");for(let i=0;i<3;i++){const x=i*.34,y=.44-(i+(right?1:0))%2*.08;s.box(x,y,.31,.34,milk);s.shape([[x-.018,y],[x+.12,y-.10],[x+.29,y-.08],[x+.34,y]],"#a4a8ab");s.box(x+.055,y+.07,.095,.10,oak);s.line(x+.10,y+.07,x+.10,y+.17);s.box(x+.19,y+.13,.065,.20,oak);}s.box(0,.79,1,.21,"#bbd5cf");},
  gondola(s,right){s.washAll("#d4e1ec");mountains(s,right,"#c5d1d8","#b1c5bf");s.shape([[.42,.41],[.55,right?.335:.25],[.64,.35],[.6,.34],[.55,.37],[.52,.34]],milk);s.line(0,.5,1,.16);},
  snowcabin(s,right){s.washAll("#c8d3df");mountains(s,right,"#d3dce3","#e8e8dc");trees(s,right,true);for(let i=0;i<24;i++){const x=s.r(),y=s.r()*.67;s.blob(x,y,.005,.005,milk);}},
  carousel(s,right){s.washAll("#e8d8d6");bulbString(s);if(right){s.box(.23,.48,.48,.32,milk);s.shape([[.18,.49],[.24,.40],[.71,.40],[.78,.49]],rose);s.text("TICKETS",.47,.64,.064,{align:"center"});}else{for(const [x,y] of [[.22,.42],[.44,.5],[.65,.41]]){s.line(x,y+.06,.43,.83);s.blob(x,y,.065,.083,x>.5?sage:rose);}}},
};
export function newWall(kind:NewEdition,s:Sketch,right:boolean){walls[kind](s,right);}
type Ground="planks"|"tile"|"grass"|"stone"|"water"|"snow";
const ground:Record<NewEdition,[Ground,string]>={
  bakery:["tile","#eadac7"],florist:["stone","#d9d9c6"],records:["planks","#ddc7b5"],pottery:["stone","#dfc9af"],postoffice:["tile","#d5ddcf"],darkroom:["tile","#c8bac0"],sewing:["planks","#e3cdb5"],gelato:["stone","#e5d6c9"],ramen:["planks","#d4b99b"],teahouse:["planks","#d9d5b6"],glasshouse:["tile","#d0dbc8"],camp:["grass","#cbd4b3"],beacon:["stone","#d3d5c9"],observatory:["stone","#c8c7d0"],kitefield:["grass","#d8dfb8"],canal:["water","#c2dcd6"],gondola:["snow","#e3e5e0"],snowcabin:["snow","#ecebe2"],carousel:["tile","#ead5c8"],
};
export function newFloor(kind:NewEdition,s:Sketch){
  const [style,color]=ground[kind];s.washAll(color);
  if(style==="planks"||style==="tile"||style==="stone"){
    const rows=style==="planks"?8:5;
    for(let i=0;i<rows;i++){s.line(0,i/rows,1,i/rows,{w:1.3});const n=style==="planks"?2:5;for(let j=0;j<n;j++){const x=(j+(style==="tile"?0:i%2*.5))/n;s.line(x,i/rows,x,(i+1)/rows,{w:1.2});}}
  }else for(let i=0;i<45;i++){const x=s.r(),y=s.r();const points:Pt[]=style==="grass"?[[x-.008,y-.012],[x,y],[x+.009,y-.024]]:[[x,y],[x+.014,y+.004],[x+.03,y-.002]];s.stroke(points,{w:1.1,alpha:.55});}
}
