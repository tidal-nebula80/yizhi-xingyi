import type {MotionOptions,MotionController} from "../pixel/motion-runtime";
export type GenieOptions=MotionOptions & {open?:boolean;onAction?:(key:string)=>void;onOpenChange?:(open:boolean)=>void};
export function mountGenieMenu(target:HTMLElement,options:GenieOptions):Omit<MotionController,"update"> & {update(options:Partial<GenieOptions>):void};