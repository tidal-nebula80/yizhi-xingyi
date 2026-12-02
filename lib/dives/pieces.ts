import type { PaperPen } from "../paperPen";

export const sand="#ead3a5", limestone="#c0b9ab", slate="#8099a3", shadow="#556f83", jade="#72ac9e", ivory="#f8ebce", rose="#dc947c", gold="#e9b46b";
export function fish(p:PaperPen,x:number,y:number,size:number,angle:number,color=ivory) {
  // A single folded silhouette keeps even the smallest schooling fish legible.
  p.at(x,y,()=> {
    const tip=size*Math.cos(angle), rise=size*Math.sin(angle);
    const point=(a:number,b:number)=>(tip*a-rise*b)+" "+(rise*a+tip*b);
    p.path("M"+point(1,0)+" Q"+point(.35,-.48)+" "+point(-.48,-.10)+" L"+point(-1,-.38)+" "+point(-.82,0)+" "+point(-1,.38)+" "+point(-.47,.10)+" Q"+point(.30,.46)+" "+point(1,0)+"Z",color);
  });
}
export function reef(p:PaperPen,x:number,y:number,s:number,color=rose) {
  p.at(x,y,()=>{
    const branch=(a:number,b:number,length:number,angle:number,depth:number)=>{
      const dx=Math.cos(angle)*length,dy=Math.sin(angle)*length;
      const d="M"+a+" "+b+"l"+dx+" "+dy;
      p.line(d,depth*1.6*s+1.6,"#82677b");p.line(d,depth*1.6*s+.15,color);
      if(depth>0){branch(a+dx,b+dy,length*.69,angle-.44,depth-1);branch(a+dx*.7,b+dy*.7,length*.75,angle+.6,depth-1);}
    };
    branch(0,0,21*s,-1.62,3);branch(0,0,15*s,-2.25,2);branch(0,0,14*s,-.95,2);
  });
}
export function crag(p:PaperPen,x:number,y:number,w:number,h:number,color=slate) {
  p.at(x,y,()=>{
    p.path(`M0 0L${w*.08} ${-h*.52} ${w*.38} ${-h} ${w*.72} ${-h*.86} ${w} ${-h*.23} ${w*.89} 0Z`,color);
    p.line(`M${w*.38} ${-h}l${w*.17} ${h*.52} ${-w*.12} ${h*.37} M${w*.55} ${-h*.48}l${w*.33} ${h*.17}`,1.1);
  });
}
export function diver(p:PaperPen,x:number,y:number) {
  p.at(x,y,()=>{
    p.path("M-22 8l12-1 8-11 13-2 2 6-14 3-7 10-13 3 6-6Z",shadow);
    p.path("M-20 11l-9 5-6-2 9-7Z",gold);
    p.path("M-8-4q2-9 10-9l7 3-4 5Z",sand);
    p.oval(13,-6,5.5,5.5,rose);p.rect(12,-10,8,3.8,jade);
    p.line("M3 0l11 6 8-3",2.4,shadow);
    p.oval(23,-17,2,2,ivory);p.oval(26,-24,1.3,1.3,ivory);
  });
}
export function lamp(p:PaperPen,x:number,y:number,angle:number) {
  p.at(x,y,()=>{
    const endY=angle*47;
    p.path(`M0 0l42 ${endY-13}q8 11 2 25Z`,"#fff0b88c");
    p.path("M-12 0l11-6 5 7-13 6Z",gold);
    p.line("M-6-2l4 6",1.3);
  });
}
export function kelp(p:PaperPen,x:number,y:number,height:number,bend:number,color=jade) {
  const pos=(u:number)=>[x+bend*u+5*Math.sin(u*6),y-height*u];
  const stem=Array.from({length:15},(_,i)=>pos(i/14).join(" ")).join(" L");
  p.line("M"+stem,2.4,"#677e73");
  for(let i=1;i<=8;i++){
    const [a,b]=pos(i/9),dir=i%2?1:-1;
    p.path(`M${a} ${b}q${dir*4} -11 ${dir*17} -15q${-dir*3} 11 ${-dir*17} 15Z`,color);
    p.line(`M${a} ${b}l${dir*12} -11`,.6);p.oval(a,b,1.4,2,gold);
  }
}
