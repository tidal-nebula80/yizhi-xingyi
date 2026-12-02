import type { MotionOptions, MotionController } from "../pixel/motion-runtime";
export type InkOptions = MotionOptions & { images: {src:string;alt:string}[]; index:number; aspect?:number; fit?:"contain"|"cover";paper?:string;duration?:number; onIndexChange:(index:number)=>void };
export function mountInkSpreadCarousel(target:HTMLElement,options:InkOptions): Omit<MotionController,"update"> & {update(options:Partial<InkOptions>):void};
