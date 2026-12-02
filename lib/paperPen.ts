const ink="#514591",cream="#fcf2dc";
export function paperPen(ctx:CanvasRenderingContext2D){
  function shape(path:Path2D,fill:string,edge=true){
    if(edge){ctx.strokeStyle="#fffaf1";ctx.lineWidth=3.0;ctx.stroke(path);}
    ctx.fillStyle=fill;ctx.fill(path);ctx.strokeStyle=ink;ctx.lineWidth=.82;ctx.stroke(path);
  }
  function path(d:string,fill:string){shape(new Path2D(d),fill);}
  function line(d:string,w=.75,color=ink){ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke(new Path2D(d));}
  function oval(x:number,y:number,rx:number,ry:number,color:string){
    const p=new Path2D();p.ellipse(x,y,rx,ry,0,0,Math.PI*2);shape(p,color);
  }
  function rect(x:number,y:number,w:number,h:number,fill:string){const p=new Path2D();p.roundRect(x,y,w,h,1.1);shape(p,fill);}
  function at(x:number,y:number,fn:()=>void){ctx.save();ctx.translate(x,y);fn();ctx.restore();}
  function label(str:string,x:number,y:number,size:number){ctx.fillStyle=ink;ctx.font="bold "+size+"px Caveat, serif";ctx.textAlign="center";ctx.fillText(str,x,y);}
  function star(x:number,y:number,r:number){
    at(x,y,()=>path(`M0 ${-r} Q0 0 ${r} 0 Q0 0 0 ${r} Q0 0 ${-r} 0 Q0 0 0 ${-r}Z`,cream));
  }
  return {path,line,oval,rect,at,label,star};
}
export type PaperPen=ReturnType<typeof paperPen>;
