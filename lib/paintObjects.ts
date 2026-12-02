import { objectNames, sceneObjects } from "./sceneObjects";
export type ObjectScene=keyof typeof sceneObjects;
const indices=new Map(objectNames.map((n,i)=>[n,i]));
let atlas:HTMLImageElement|undefined;
let ready:Promise<void>|undefined;

export function loadSceneObjects(){
  if(!ready){
    const image=new Image();
    image.src="/stationery/scene-objects.webp";
    ready=image.decode().then(()=>{atlas=image;}).catch(()=>{ready=undefined;});
  }
  return ready;
}
export function paintObject(c:CanvasRenderingContext2D,kind:ObjectScene,x:number,baseline:number,size:number){
  if(!atlas)return;
  const index=indices.get(sceneObjects[kind])!;
  c.save();
  c.fillStyle="rgba(71,62,52,.15)";
  c.beginPath();c.ellipse(x,baseline-1,size*.39,size*.065,0,0,Math.PI*2);c.fill();
  c.drawImage(atlas,index%16*96,Math.floor(index/16)*96,96,96,x-size/2,baseline-size,size,size);
  c.restore();
}
