import { flavours } from "./flavours";
import { lateNight } from "./lateNight";
import { streetFood } from "./streetFood";
import { city } from "./city";
import { nature } from "./nature";
import { craft } from "./craft";
import { play } from "./play";
import { season } from "./season";
export const atlas={...lateNight,...streetFood,...flavours,...city,...nature,...craft,...play,...season};
export type AtlasKind=keyof typeof atlas;
export function isAtlas(kind:string):kind is AtlasKind {return Object.hasOwn(atlas,kind);}
