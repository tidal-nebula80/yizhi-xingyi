export type Paint = "wood" | "cream" | "peach" | "line" | "ink" | "gold" | "blue" | "rose" | "leaf" | "coral" | "plum" | "metal";
export type Setting = "counter" | "awning" | "window" | "tile" | "sea" | "bamboo" | "seven" | "family" | "spicy" | "brick" | "stone" | "sky" | "meadow" | "mountain" | "snow" | "night" | "workshop" | "stage";
export type AtlasScene = {
  name:string; theme:string; action:string; hint:string; note:string; words:string; group:string;
  setting:Setting; motion:readonly [number,number,number,number?,number?];
  still:readonly (readonly [Paint,string])[]; moving:readonly (readonly [Paint,string])[];
};
