import { stops1 } from "./stops1";
import { stops2 } from "./stops2";
import { stops3 } from "./stops3";
import { stops4 } from "./stops4";
import { stops5 } from "./stops5";
import { stops6 } from "./stops6";
import { stops7 } from "./stops7";
import { stops8 } from "./stops8";
export const stops={...stops1,...stops2,...stops3,...stops4,...stops5,...stops6,...stops7,...stops8};
export type StopId=keyof typeof stops;
export type Stop=(typeof stops)[StopId];
export type Silhouette=Stop[4];
export type Activity=Stop[5];
export function isStop(id:string):id is StopId {return Object.hasOwn(stops,id);}
