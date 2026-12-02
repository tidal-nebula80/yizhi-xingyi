import { drawKeepsake } from "./editionKeepsakes";
import { workshopPaper, type DrawPiece } from "./workshopPaper";
import { courtyardPaper } from "./courtyardPaper";
import { travelPaper } from "./travelPaper";
import type { NewEdition } from "./newDateEditions";
import type { PaperPen } from "./paperPen";
import type { Hit } from "./editionArt";

const pieces:Record<NewEdition,DrawPiece>={...workshopPaper,...courtyardPaper,...travelPaper};
// Bounds follow the movable cutout in the same 200-unit space used to paint it.
type Bounds=[number,number,number,number];
const targets:Record<NewEdition,(t:number)=>Bounds>={
  bakery:t=>[52+30*t,99+14*t,98,48], florist:()=>[32,60,136,111],
  records:()=>[51,108,105,44], pottery:()=>[58,70,79,85],
  postoffice:()=>[54,50,56,100], darkroom:()=>[36,123,123,47], sewing:()=>[56,83,94,64],
  gelato:t=>[57+37*t,64,42,54], ramen:()=>[54,75,85,73],teahouse:()=>[46,78,85,65],
  glasshouse:()=>[98,80,65,60],camp:()=>[116,94,45,57],beacon:()=>[73,38,48,48],
  observatory:()=>[53,64,99,76],kitefield:t=>[81+25*t,68-39*t,58,52],
  canal:t=>[24+105*t,120,50,37],gondola:t=>[42+83*t,77-27*t,53,60],
  snowcabin:()=>[35,96,109,60],carousel:()=>[37,86,127,70],
};
export function drawNewEdition(kind:NewEdition,p:PaperPen,t:number):Hit[] {
  pieces[kind](p,t);
  drawKeepsake(kind,p);
  const [x,y,w,h]=targets[kind](t);
  return [{part:"activate",x,y,w,h}];
}
