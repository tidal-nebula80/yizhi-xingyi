let grain:CanvasPattern|null=null;
function fibres(ctx:CanvasRenderingContext2D){
  if(grain)return grain;
  const tile=document.createElement("canvas");tile.width=tile.height=48;
  const c=tile.getContext("2d")!;
  for(let i=0;i<130;i++){
    c.fillStyle=i%3?"rgba(255,249,217,.3)":"rgba(91,74,63,.18)";
    c.fillRect((i*37+i*i)%48,(i*17+Math.floor(i/3))%48,.6+i%3,.42);
  }
  grain=ctx.createPattern(tile,"repeat");
  return grain;
}
export function finishPaper(ctx:CanvasRenderingContext2D){
  ctx.save();
  ctx.globalCompositeOperation="source-atop";
  const wash=ctx.createLinearGradient(36,38,127,164);
  wash.addColorStop(0,"rgba(255,247,208,.16)");
  wash.addColorStop(.52,"rgba(255,249,229,.03)");
  wash.addColorStop(1,"rgba(87,58,66,.13)");
  ctx.fillStyle=wash;ctx.fillRect(0,0,200,200);
  const texture=fibres(ctx);
  if(texture){ctx.fillStyle=texture;ctx.fillRect(0,0,200,200);}
  ctx.restore();
}
