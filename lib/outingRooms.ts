import type { Sketch } from "./sketch";
import type { Edition } from "./dateEditions";

const mint="#c8d8c0", sky="#d8e6ee", cream="#fbefd8", wood="#dbc4a7", pink="#e7c4bd";
export function outingWall(kind:Edition,s:Sketch,right:boolean){
  switch(kind){
    case "hotpot":{
      s.washAll("#f2dfcb");s.box(0,.70,1,.30,"#dabda9");
      for(let i=0;i<5;i++)s.line(i*.22,.72,i*.22,1);
      if(right){
        s.box(.25,.25,.49,.36,cream);s.text("今日鲜味",.50,.36,.07,{align:"center"});
        for(let i=0;i<3;i++)s.line(.32,.40+i*.055,.65-i*.04,.40+i*.055);
      }else for(const x of [.23,.52,.81]){s.line(x,0,x,.21);s.blob(x,.32,.09,.12,pink);s.ellipse(x,.32,.04,.12);s.line(x,.44,x,.51);}
      return true;
    }
    case "market":{
      s.washAll("#e7ebda");
      s.box(.07,.15,.86,.13,cream);s.text(right?"FRESH  DAILY":"MARKET",.50,.24,.070,{align:"center"});
      for(let j=0;j<3;j++){
        const y=.45+j*.20;
        for(let i=0;i<7;i++){const x=.09+i*.12;
          if(right)s.blob(x+.035,y-.04,.044,.044,[pink,mint,wood][(i+j)%3]);
          else{s.box(x,y-.11,.078,.11,[cream,sky,pink][(i+j)%3]);s.box(x+.01,y-.07,.058,.025,cream);}
        }
        s.box(.045,y,.91,.025,wood);
      }return true;
    }
    case "park":
    case "track":{
      s.washAll(sky);
      if(kind==="track"&&!right){
        s.box(.07,.36,.87,.42,"#dfcbba");
        for(let j=0;j<2;j++)for(let i=0;i<6;i++)s.box(.12+i*.136,.4+j*.16,.081,.09,sky);
        s.box(.05,.33,.91,.035,cream);
      } else{
        for(let i=0;i<5;i++){const x=i*.23+.025;const y=.53+.06*Math.sin(i+(right?2:0));
          s.box(x,y+.04,.028,.24,wood);s.blob(x+.012,y,.109,.13,i%2?mint:"#d5dfbe");}
      }
      s.box(0,.75,1,.25,mint);
      if(kind==="track"&&right){s.rect(.20,.54,.48,.23);for(let i=1;i<6;i++)s.line(.20+i*.08,.54,.20+i*.08,.77,{w:1});s.line(.2,.64,.68,.64);}
      if(kind==="park"&&!right){s.shape([[.03,1],[.32,.76],[.51,.76],[.35,1]],cream);}
      return true;
    }
    case "aquarium":{
      s.washAll("#bfdce4");
      for(let i=0;i<4;i++){const x=.08+i*.24;s.shape([[x,0],[x+.055,0],[x+.24,.72]],"#d9efec",{alpha:.25,w:.5});}
      for(let i=0;i<7;i++){const x=i*.15+.02,y=.83+(i%3)*.04;s.stroke([[x,y],[x-.02,y-.10],[x+.02,y-.17],[x,y-.24]],{w:3,alpha:.6});}
      for(let i=0;i<4;i++)s.circle(.15+i*.19,.32+.12*Math.sin(i+(right?3:0)),.012,{w:1.2});
      if(right)s.shape([[.18,.42],[.39,.36],[.49,.26],[.62,.38],[.85,.40],[.63,.46],[.57,.57],[.53,.46],[.40,.45]],"#b6c6d3");
      else {s.blob(.42,.45,.13,.06,"#b0cad4");s.shape([[.32,.44],[.23,.37],[.24,.51]],"#b0cad4");}
      s.box(0,.92,1,.08,"#d6d6c6");return true;
    }
    case "station":{
      s.washAll(sky);s.box(0,.70,1,.30,"#d4d7d6");s.box(0,.13,1,.05,wood);
      for(const x of [.08,.91]){s.box(x,.15,.025,.68,wood);s.line(x,.28,x+.085,.17);}
      if(right){s.box(.22,.31,.51,.22,"#c4d8cd");s.text("PLATFORM",.48,.41,.053,{align:"center"});s.text("02",.48,.50,.076,{align:"center"});}
      else {s.blob(.45,.39,.1,.10,cream);s.line(.45,.39,.45,.32);s.line(.45,.39,.51,.41);}
      return true;
    }
    default:return false;
  }
}
export function outingFloor(kind:Edition,s:Sketch){
  switch(kind){
    case "aquarium":s.washAll("#bed2da");for(let i=0;i<6;i++)s.line(i/6,0,i/6,1,{w:1.1});return true;
    case "park":s.washAll(mint);s.shape([[0,.9],[.45,.56],[1,.28],[1,.54],[.55,.74],[.3,1],[0,1]],cream);return true;
    case "track":s.washAll("#cbdcb7");return true;
    case "station":s.washAll("#ddd9d0");for(let i=0;i<8;i++)s.box(.05+i*.12,.14,.08,.025,"#e1c48d");return true;
    case "hotpot":
    case "market":s.washAll(kind==="hotpot"?"#e4cebd":"#e4e8dd");for(let i=0;i<5;i++){s.line(i/5,0,i/5,1,{w:1.1});s.line(0,i/5,1,i/5,{w:1.1});}return true;
    default:return false;
  }
}
