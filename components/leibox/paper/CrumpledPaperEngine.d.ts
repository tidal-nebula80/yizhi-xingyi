import type {MotionOptions,MotionController} from "../pixel/motion-runtime";
export type PaperOptions = MotionOptions & {src:string;open:boolean;onToggle:()=>void;onError?:()=>void};
export function mountCrumpledPaper(target:HTMLElement,options:PaperOptions): Omit<MotionController,"update"> & {update(options:Partial<PaperOptions>):void};
