export type Surface = CanvasRenderingContext2D;
export const ink = "#595858";
export function cut(c:Surface,d:string,fill:string|CanvasGradient,edge=ink,weight=.72){
  const p=new Path2D(d);
  c.fillStyle=fill;c.fill(p,"evenodd");
  if(weight){c.lineWidth=weight;c.strokeStyle=edge;c.stroke(p);}
}
export function line(c:Surface,d:string,color=ink,weight=.7){
  c.strokeStyle=color;c.lineWidth=weight;c.stroke(new Path2D(d));
}
export function oval(c:Surface,x:number,y:number,rx:number,ry:number,fill:string,edge=ink){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
  c.strokeStyle=edge;c.lineWidth=.65;c.stroke();
}
export function wash(c:Surface,top:string,base:string,y=48,bottom=145){
  const g=c.createLinearGradient(0,y,12,bottom);g.addColorStop(0,top);g.addColorStop(1,base);return g;
}
export function place(c:Surface,x:number,y:number,scale:number,draw:()=>void){
  c.save();c.translate(x,y);c.scale(scale,scale);draw();c.restore();
}
export function seedOf(name:string){
  return Array.from(name).reduce((a,ch)=>(Math.imul(a,31)+ch.charCodeAt(0))>>>0,1);
}
export function stipple(c:Surface,outline:string,seed:number,tint:string,n=100){
  c.save();c.clip(new Path2D(outline),"evenodd");
  // A fixed run of lithographic marks: the surface stays still while paper moves.
  let s=seed|0;
  function roll(){s=(Math.imul(s,1664525)+1013904223)|0;return (s>>>0)/4294967296;}
  c.strokeStyle=tint;c.lineWidth=.46;c.beginPath();
  for(let i=0;i<n;i++){const x=8+roll()*184,y=30+roll()*118;
    c.moveTo(x,y);c.quadraticCurveTo(x+2,y-.5,x+2+roll()*5,y-1-roll()*2);}
  c.stroke();c.restore();
}
