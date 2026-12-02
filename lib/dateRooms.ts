import type { Room } from "./rooms";
import { isoLayers, WHITE, type Iso, type V3 } from "./iso";
import type { Pt, Sketch } from "./sketch";
import { tint } from "./style";

export type PaperOffsets = Record<string, [number, number]>;
export const furnitureIds: Record<string, string[]> = {
  cinema: ["seat8", "seat9", "corn"], walk: ["tree", "bench", "scarf", "lamp"],
};
export const wallPapers: Record<string, [number, number, number, number]> = {
  ticket8: [.52,.42,.30,.10], ticket9: [.56,.53,.30,.10], streetSign: [.17,.54,.34,.105],
};
const cream = "#fff0c8", rose = "#e3adb9", wood = "#dcbf9e", sage = "#c6d9bd";
const softPen = { w: 1.3, alpha: .62 };

function panel(s: Sketch, x: number, y: number, w: number, h: number, color: string) {
  const edge = s.rectPts(x, y, w, h);
  s.sticker(edge, 5, .18, tint(color));
  s.stroke(edge, {closed:true,w:2});
}

// A padded cinema seat, with the numbered upholstery facing the aisle.
function cinemaSeat(iso: Iso, y: number, number: string) {
  const x = .42, width = .235;
  iso.box(x+.065, y+.06, 0, .12, .115, .101, WHITE, {color:"#a8a4b9"});
  iso.box(x, y, .095, .25, width, .058, WHITE, {color:rose});
  iso.box(x, y, .146, .23, .026, .043, WHITE, {color:wood});
  iso.box(x, y+width-.026, .146, .23, .026, .043, WHITE, {color:wood});
  const back: V3[] = [[x+.233,y,.126],[x+.255,y,.34],[x+.26,y+.024,.364],
    [x+.26,y+width-.025,.364],[x+.255,y+width,.34],[x+.233,y+width,.126]];
  iso.face(back, tint(rose));
  iso.path(back.slice(1,5).map(([a,b,z])=>[a+.003,b,z-.022]),softPen);
  for (const n of [.06,.114,.17]) iso.line([x+.242,y+n,.19],[x+.25,y+n,.285],softPen);
  iso.at([x+.25,y+width/2,.314],(s,[px,py],u)=>s.text(number,px,py,.026*u,{align:"center"}));
}

export const cinema: Room = {
  name:"cinema", mood:"散场以后，再坐一会儿",
  left(s) {
    s.washAll(tint("#e2ddec"),1);
    panel(s,.075,.215,.85,.48,"#ccc8df");
    s.box(.105,.244,.79,.415,tint("#e1e7f3"));
    // A quiet film still: two swallows, a crescent and hills beside a lake.
    s.blob(.71,.343,.043,.046,tint(cream),{w:1.5});
    const hills: Pt[]=[[.11,.56],[.23,.48],[.32,.52],[.42,.41],[.55,.50],[.66,.475],[.84,.55],[.89,.53],[.89,.65],[.11,.65]];
    s.shape(hills,tint("#d2d0e3"),{w:1.6});
    s.shape([[.11,.61],[.23,.575],[.38,.59],[.56,.55],[.74,.58],[.89,.56],[.89,.65],[.11,.65]],tint("#c3d9d4"),{w:1.3});
    for(const [x,y] of [[.26,.37],[.32,.34]]) s.stroke([[x-.018,y-.008],[x,y+.005],[x+.019,y-.012]],{w:2});
    for(const x of [.045,.92]) {
      const pleat:Pt[]=[[x,.13],[x+.038,.13],[x+.045,.38],[x+.024,.50],[x+.043,.76],[x+.003,.75],[x+.011,.48]];
      s.shape(pleat,tint(rose),{w:2});s.line(x+.009,.48,x+.026,.48,{w:2});
    }
    s.line(.035,.125,.977,.125,{w:3});s.rect(.32,.75,.36,.05,softPen);
    s.text("S A L L E   0 2",.50,.786,.032,{align:"center"});
  },
  right(s, offsets: PaperOffsets = {}) {
    s.washAll(tint("#eee1e3"),1);
    for(const x of [.10,.29,.48,.67,.86]) s.line(x,.14,x,.82,{w:1.1,alpha:.35});
    panel(s,.13,.27,.30,.34,"#fff1d5");
    const disc=s.ellipsePts(.28,.40,.09,.09);
    s.shape(disc,tint("#caccdb"));
    for(let i=0;i<5;i++){const a=i*Math.PI*2/5;s.blob(.28+.048*Math.cos(a),.40+.048*Math.sin(a),.016,.016,WHITE,{w:1});}
    s.text("CINEMA",.28,.56,.045,{align:"center"});
    // Two perforated tickets on a pinboard.
    for(const [id, seat] of [["ticket8","07 / 08"],["ticket9","07 / 09"]] as const) {
      const [sx,sy,w,h] = wallPapers[id];
      const [dx,dy] = offsets[id] ?? [0,0];
      const x=sx+dx, y=sy+dy;
      s.mark(id,s.rectPts(x,y,w,h));
      panel(s,x,y,.30,.10,cream);
      for(let k=0;k<4;k++)s.line(x+.218,y+.012+k*.021,x+.218,y+.022+k*.021,softPen);
      s.text(seat,x+.107,y+.058,.043);s.star(x+.257,y+.051,.018,{w:1});
    }

    s.line(.02,.84,.98,.84,{w:2});
  },
  floor(s) {
    s.washAll(tint("#ecd9db"),1);
    for(const x of [.14,.17,.81,.84])s.line(x,.025,x,.98,{w:1.6,alpha:.65});
    for(const x of [.09,.91]) for(const y of [.12,.38,.64,.90])s.box(x-.013,y,.026,.04,tint(cream),softPen);
    for(let i=0;i<55;i++){const x=s.r(), y=s.r();s.line(x,y,x+.006,y-.003,{w:.9,alpha:.35});}
  },
  popups:isoLayers([
    iso=>cinemaSeat(iso,.19,"08"),
    iso=>cinemaSeat(iso,.50,"09"),
    iso=>{
      const x=.40,y=.473,z=.12;
      iso.cyl(x,y,z,.037,.106,WHITE,{r2:.056,color:rose});
      for(const a of [.15,.75,1.35])iso.line([x+.036*Math.cos(a),y+.036*Math.sin(a),z+.008],[x+.054*Math.cos(a),y+.054*Math.sin(a),z+.098],{w:2});
      for(let i=0;i<13;i++){
        const a=i*2.40,r=.042*Math.sqrt(i/13);
        iso.cyl(x+r*Math.cos(a),y+r*Math.sin(a),z+.099,.015,.012+(i%3)*.005,WHITE,{r2:.012,color:cream,w:1});
      }
    }
  ]),
};

function bench(iso: Iso) {
  for(const x of [.39,.78]) for(const y of [.27,.40])iso.box(x,y,0,.023,.023,.20,WHITE,{color:"#abb6ad"});
  for(const x of [.39,.78])iso.box(x,.265,.18,.023,.024,.22,WHITE,{color:wood});
  for(const z of [.27,.345])iso.box(.345,.26,z,.52,.028,.055,WHITE,{color:wood});
  for(const y of [.262,.323,.384])iso.box(.345,y,.18,.52,.051,.026,WHITE,{color:wood});
}

function scarf(iso: Iso) {
  // A scarf left across the seat, one end hanging over the front.
  iso.face([[.60,.29,.212],[.68,.29,.212],[.70,.434,.212],[.62,.434,.212]],tint(rose));
  iso.face([[.62,.434,.213],[.70,.434,.213],[.704,.445,.115],[.623,.445,.106]],tint(rose));
  for(let j=0;j<5;j++)iso.line([.625+j*.017,.445,.113],[.625+j*.017,.446,.094],{w:1});
}

export const walk: Room = {
  name:"walk", mood:"绕远一点，再陪你走一段",
  left(s) {
    s.washAll(tint("#e6edf0"),1);
    // A corner shop: glazed door, jars in the window and a striped canvas awning.
    s.box(.09,.25,.78,.69,tint("#f2dfca"),{w:2.1});
    panel(s,.155,.29,.65,.119,cream);
    s.text("CORNER STORE",.48,.373,.058,{align:"center"});
    s.box(.145,.54,.39,.29,tint("#d2e4df"));
    s.line(.34,.54,.34,.83,softPen);
    for(let j=0;j<5;j++){
      const x=.174+j*.062,y=.77-(j%2)*.027;
      s.box(x,y,.036,.81-y,tint(j%2?rose:cream),softPen);
      s.line(x+.003,y-.009,x+.034,y-.009,softPen);
    }
    s.box(.58,.52,.23,.41,tint("#c6d7cc"));s.box(.605,.55,.18,.20,tint("#e2ecf0"));
    s.circle(.768,.79,.010,{w:1.5});
    for(let i=0;i<8;i++){
      const a=.105+i*.094;
      s.shape([[a,.424],[a+.094,.424],[a+.113,.515],[a+.017,.515]],tint(i%2?"#f9ecd4":"#e1b7ad"),{w:1.5});
      s.box(a+.017,.515,.094,.027,tint(i%2?"#f9ecd4":"#e1b7ad"),{w:1.3});
    }
    s.box(.075,.93,.81,.033,tint(wood));
  },
  right(s, offsets: PaperOffsets = {}) {
    s.washAll(tint("#e2e9ed"),1);
    s.blob(.72,.23,.048,.048,tint(cream),{w:1.1});
    const skyline:Pt[]=[[0,.65],[0,.49],[.09,.49],[.09,.4],[.20,.4],[.20,.51],[.36,.51],[.36,.45],[.48,.45],[.48,.60],[.62,.60],[.62,.50],[.77,.50],[.77,.58],[1,.58],[1,.82],[0,.82]];
    s.shape(skyline,tint("#d7d9e6"),softPen);
    for(const [x,y] of [[.12,.43],[.40,.49],[.67,.55]])s.box(x,y,.025,.036,tint(cream),softPen);
    s.box(0,.75,1,.19,tint("#d1dcc9"),{w:1.4});
    for(let i=0;i<29;i++){const x=s.r(),y=.775+s.r()*.13;s.stroke([[x-.009,y-.006],[x,y],[x+.012,y-.011]],softPen);}
    const [dx,dy] = offsets.streetSign ?? [0,0];
    const [x,y,w,h] = wallPapers.streetSign;
    panel(s,x+dx,y+dy,w,h,cream);s.text("WILLOW LANE",.34+dx,.61+dy,.040,{align:"center"});
    s.mark("streetSign",s.rectPts(x+dx,y+dy,w,h));
  },
  floor(s) {
    s.washAll(tint("#e2e5cb"),1);
    const path:Pt[]=[[.02,1],[.40,1],[1,.40],[1,.02]];
    s.shape(path,tint("#eedcc9"),{w:2});
    for(let i=0;i<7;i++){
      const x=.095+i*.135;
      s.line(x,1.02-x,x+.18,1.20-x,softPen);
    }
    for(let i=0;i<32;i++){
      const x=s.r(),y=s.r();if(x+y>1 && x+y<1.42)continue;
      s.stroke([[x-.008,y-.01],[x,y],[x+.006,y-.016]],{w:1.3,alpha:.56});
    }
    for(const [x,y] of [[.65,.51],[.73,.45],[.41,.78],[.52,.61]]) {
      s.shape([[x-.021,y],[x,y-.012],[x+.02,y-.002],[x,y+.014]],tint("#e6c29c"),softPen);
      s.line(x-.022,y,x+.024,y-.002,softPen);
    }
  },
  popups:isoLayers([
    iso=>{
      const x=.16,y=.20;
      iso.cyl(x,y,0,.028,.45,WHITE,{r2:.017,color:wood});
      iso.line([x,y,.38],[x+.075,y,.51],{w:3});
      // Each canopy is a single scalloped paper silhouette with a few pencil leaf marks.
      for(const [dx,dy,z,r] of [[-.05,.02,.55,.10],[.065,0,.55,.12],[.005,.03,.66,.13]]){
        const leaves:V3[]=Array.from({length:64},(_,i)=>{
          const a=i*Math.PI/32, radius=r*(1+.065*Math.cos(9*a));
          return [x+dx+Math.cos(a)*radius*.71,y+dy-Math.cos(a)*radius*.71,z+Math.sin(a)*radius];
        });
        iso.face(leaves,tint(sage),{w:1.8});
        iso.at([x+dx,y+dy,z],(s,[px,py],u)=>{
          for(const [ox,oy] of [[-.038,.014],[.023,-.032],[.035,.037]])s.stroke([[px+(ox-.012)*u,py+oy*u],[px+ox*u,py+(oy+.008)*u],[px+(ox+.013)*u,py+(oy-.003)*u]],softPen);
        });
      }
    },
    bench,
    scarf,
    iso=>{
      const x=.83,y=.61;
      iso.cyl(x,y,0,.051,.031,WHITE,{color:wood});
      iso.cyl(x,y,.031,.018,.55,WHITE,{r2:.013,color:"#aebdb4"});
      iso.cyl(x,y,.57,.038,.12,WHITE,{r2:.064,color:cream});
      for(const a of [0,1.2,2.4])iso.line([x+Math.cos(a)*.038,y+Math.sin(a)*.038,.57],[x+Math.cos(a)*.064,y+Math.sin(a)*.064,.69],{w:2});
      iso.cyl(x,y,.69,.077,.057,WHITE,{r2:.012,color:"#adbbb5"});
      iso.cyl(x,y,.747,.012,.018,WHITE,{color:wood});
      iso.mark("lantern",[[x-.065,y+.065,.57],[x+.065,y-.065,.69]]);
    }
  ]),
};
