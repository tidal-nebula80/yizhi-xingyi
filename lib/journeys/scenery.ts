import type { Sketch } from "../sketch";
import type { Stop } from "./places";

// Secondary scenery occupies the far bank, leaving the moving cutout clear.
export function farBank(s:Sketch,stop:Stop,right:boolean){
  const [,city,,,art,,,country]=stop;
  const european=["法国","意大利","荷兰","英国","捷克","葡萄牙","奥地利","西班牙"].includes(country);
  if(["重庆","香港","上海","广州","武汉","深圳","纽约","新加坡","悉尼","温哥华","迪拜"].includes(city)){
    for(let i=0;i<8;i++){
      const x=i*.136-.035, h=.09+(i*17+(right?5:9))%21/100,y=.72-h;
      s.box(x,y,.106,h,i%3===0?"#b3bfc9":"#c9cbd0");
      for(let row=0;row<Math.floor(h/.05);row++)for(let col=0;col<2;col++)
        s.box(x+.018+col*.041,y+.022+row*.05,.023,.016,"#f3ded0",{w:.65});
    }
    s.box(0,.72,1,.028,"#b6aa99");return true;
  }
  if(european){
    for(let i=0;i<5;i++){
      const x=i*.21-.016,y=.45+(i+(right?1:0))%3*.045;
      s.box(x,y,.192,.74-y,["#e7cea9","#dcb8a8","#dbcbbb"][i%3]);
      if(city==="巴黎")s.shape([[x-.008,y],[x+.025,y-.078],[x+.16,y-.078],[x+.198,y]],"#afb7c2");
      else s.shape([[x-.012,y],[x+.082,y-.085],[x+.201,y]],"#ba958b");
      for(let j=0;j<4;j++){const wx=x+.023+(j%2)*.084,wy=y+.025+Math.floor(j/2)*.072;
        s.box(wx,wy,.051,.048,"#b4c3ca",{w:1});s.line(wx+.026,wy,wx+.026,wy+.048,{w:.7});}
      if(city==="威尼斯")s.stroke([[x+.048,.70],[x+.048,.65],[x+.061,.63],[x+.105,.63],[x+.116,.65],[x+.116,.7]],{w:1.4});
    }
    s.box(0,.74,1,.02,"#cbbba9");return true;
  }
  if(["杭州","苏州","扬州","无锡","京都","大理","桂林"].includes(city)){
    for(let i=0;i<3;i++){
      const x=.08+i*.35, y=.58+i%2*.032;
      s.box(x,y,.20,.13,"#f2e9d6");
      s.shape([[x-.025,y],[x+.095,y-.061],[x+.21,y-.017],[x+.23,y+.008]],"#9ca8a5");
      s.box(x+.028,y+.037,.051,.06,"#bfada0");s.rect(x+.122,y+.035,.055,.043,{w:1.1});
    }
    if(!right){s.stroke([[0,.22],[.14,.24],[.26,.21],[.34,.14]],{w:3});for(let j=0;j<6;j++){
      const x=.045+j*.048,y=.23-j*.007;s.stroke([[x,y],[x+.018,y+.085],[x+.006,y+.18]],{w:1.3});
      s.blob(x+.01,y+.13,.014,.026,"#a9bda0",{w:1});}}
    return true;
  }
  if(art==="desert"||art==="dune"){
    for(let i=0;i<6;i++)s.stroke([[i*.18,.7],[i*.18+.05,.68],[i*.18+.11,.67]],{w:.9});return true;
  }
  return false;
}
