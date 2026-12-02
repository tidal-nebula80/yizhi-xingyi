import type { Stop } from "./places";

type C = CanvasRenderingContext2D;
const ink="#5c5b61", stone="#d4bda2", light="#f6e5c4";
function piece(c:C, d:string, fill:string){
  const path=new Path2D(d);
  c.fillStyle=fill;c.strokeStyle=ink;c.lineWidth=.85;c.fill(path,"evenodd");c.stroke(path);
}
function line(c:C,d:string,color=ink,width=.75){c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(d));}
function ellipse(c:C,x:number,y:number,rx:number,ry:number,fill:string){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();c.strokeStyle=ink;c.lineWidth=.7;c.stroke();
}

const arches:Record<string,number>={"颐和园十七孔桥":17,"京杭运河拱宸桥":3,"清名桥":1,"西湖断桥":1,"什刹海银锭桥":1,"束河古镇青龙桥":2,"塞纳河新桥":7,"圣天使桥":5,"查理大桥":9,"七星公园花桥":4,"清明上河园虹桥":1,"中央公园弓桥":1,"瘦西湖五亭桥":5};
function archBridge(c:C,place:string,count:number){
  const european=/查理|天使|塞纳/.test(place),wood=place.includes("虹桥"), bow=place.includes("弓桥");
  const width=166/count,base=141, color=wood?"#c78561":bow?"#b8c6b6":stone;
  let outline="M17 141 Q16 123 26 122 Q100 88 174 122 Q183 124 183 141Z";
  for(let i=0;i<count;i++){
    const x=17+(i+.5)*width;
    const ry=(16+13*Math.sin((i+.5)*Math.PI/count))*(count===17?.6:1);
    const rx=Math.min(53,width*.42);
    outline+=`M${x-rx} 142v-2a${rx} ${ry} 0 0 1 ${2*rx} 0v2Z`;
  }
  piece(c,outline,color);
  line(c,"M18 127Q100 86 182 127",light,3);
  for(let i=0;i<=24;i++){
    const f=i/24,x=19+162*f,y=125-20*Math.sin(f*Math.PI);
    line(c,`M${x} ${y}v-5`,ink,1);
    if(i%2===0)ellipse(c,x,y-5.8,1.15,1.2,light);
    if(european && i%4===0){
      piece(c,`M${x-2} ${y-5}l1 -7h2l2 7Z`,"#877e72");
      ellipse(c,x+.2,y-14,1.5,1.7,"#938776");
    }
  }
  line(c,"M19 120Q100 80 181 120",ink,1);
  if(place.includes("五亭"))for(let i=0;i<5;i++){
    const x=40+i*30,y=108-8*Math.sin(i*Math.PI/4);
    line(c,`M${x-6} ${y+2}v-10m12 10v-10`,"#a16c59",2);
    piece(c,`M${x-12} ${y-7}q9 -1 12 -10q5 9 12 10q-12 5 -24 0Z`,"#dfb664");
  }
}

export function steelBridge(c:C,place:string){
  const harbour=place==="海港大桥",brooklyn=place==="布鲁克林大桥";
  const red=/金门|四月/.test(place),metal=red?"#ad563e":harbour?"#465a60":"#847a6e";
  if(harbour){
    for(let i=0;i<=18;i++){
      const f=i/18,x=28+144*f,y=133-62*4*f*(1-f), yy=133-52*4*f*(1-f);
      if(i<18){const next=(i+1)/18;line(c,`M${x} ${yy}L${x+8} ${133-62*4*next*(1-next)}`,metal,1.1);}
      line(c,`M${x} ${y}V${yy} M${x} ${yy}V128`,metal,.9);
    }
    line(c,"M28 133Q100 9 172 133 M28 133Q100 29 172 133",metal,2.4);
    for(const x of [22,168])piece(c,`M${x} 143l3 -38h7l3 38Z`,"#b7a99a");
  } else {
    for(const x of [48,139]){
      if(brooklyn){
        piece(c,`M${x-11} 144v-73l3 -6h16l4 5v74Z M${x-7} 132v-34l3 -8 3 8v34Z M${x+1} 132v-34l3 -8 3 8v34Z`,stone);
        line(c,`M${x-10} 74h21m-20 5h20`,"#867564");
      } else {
        piece(c,`M${x-6} 142l2 -83h3v83Z M${x+3} 142v-83h3l2 83Z`,metal);
        for(let i=0;i<4;i++)line(c,`M${x-3} ${69+i*17}h8l-7 12`,metal,1.4);
      }
    }
    line(c,"M6 121Q33 115 48 69Q94 154 139 69Q163 111 195 119",metal,1.8);
    for(let i=1;i<16;i++){
      const f=i/16,x=48+91*f,y=69+170*f*(1-f);
      line(c,`M${x} ${y}V127`,metal,.85);
      if(brooklyn && i%2)line(c,`M${x} 126L${f<.5?48:139} 72`,metal,.55);
    }
  }
  piece(c,"M6 126L194 123v5L6 131Z",metal);
  line(c,"M7 126L192 123",light,.9);
}

const pagodas:Record<string,readonly [number,string,number]>={"大雁塔":[7,"#c49d72",.9],"虎丘塔":[7,"#b7a184",.78],"雷峰塔":[5,"#946a58",1.08],"铁塔公园":[13,"#8d785d",.65],"大明寺栖灵塔":[9,"#956f58",.82],"黄鹤楼":[5,"#d39855",1.25],"滕王阁":[4,"#5a877e",1.32],"莫高窟九层楼":[9,"#945b46",1.2],"白塔山":[7,"#e5e2cd",.65],"洛邑古城":[6,"#927359",.8]};
function pagoda(c:C,place:string,layers:number,color:string,w:number){
  c.save();c.translate(100,145);if(place==="虎丘塔")c.rotate(.044);
  if(place.includes("莫高窟"))piece(c,"M-89 0v-83l21 -6 15 -18 15 7 28 -12 29 4 22 -5 24 11 22 7v94Z","#c99e78");
  for(let i=0;i<layers;i++){
    const f=i/layers,h=107/layers,y=-i*h,half=(32*(1-f)+9)*w;
    piece(c,`M-${half} ${y}v-${h}h${half*2}v${h}Z`,place==="大雁塔"?"#d3ae87":"#d4ad83");
    const count=Math.max(1,Math.floor(half/5));
    for(let j=0;j<count;j++){
      const xx=-half+(j+.5)*2*half/count;
      line(c,`M${xx} ${y-1}v-${h*.63}`,i%2?"#866b58":"#8c624e",1.6);
    }
    const eave=place==="大雁塔"?2.5:5.8;
    piece(c,`M-${half+eave} ${y-h-1}Q-${half*.55} ${y-h+4} 0 ${y-h-3}Q${half*.58} ${y-h+3} ${half+eave} ${y-h-2}l-3 4Q0 ${y-h+6} -${half+eave} ${y-h+1}Z`,color);
  }
  line(c,"M0 -106v-14",ink,1);ellipse(c,0,-115,2,2,color);c.restore();
}

function needle(c:C,place:string){
  if(place==="哈利法塔"){
    piece(c,"M77 149L79 122 83 119 83 96 87 93 88 76 92 71 93 56 96 52 97 33 100 29 101 12 102 48 105 53 106 76 110 79 111 103 116 107 117 125 124 130 126 148Z","#91abba");
    for(let i=0;i<9;i++)line(c,`M${83+i*4} 145V${Math.abs(4-i)*19+47}`,"#e1ddc6",.8);
  } else if(place==="南山首尔塔"){
    piece(c,"M93 147L98 77h5l4 70Z","#ccd5cd");
    piece(c,"M87 71l4 -8h18l6 8 -4 9H91Z","#91aba6");line(c,"M90 73h22",light,2);
    line(c,"M101 62V24","#aa6f5c",2.4);line(c,"M101 34v-8","#f4e3ce",1.7);
  } else {
    piece(c,"M88 147Q96 100 91 56Q100 50 110 56Q105 99 114 147Z","#c1ad8c");
    for(let i=0;i<7;i++)line(c,`M91 ${65+i*10}l17 16m0 -16l-16 16`,"#876f58",.8);
    ellipse(c,101,54,13,5,"#8c9487");ellipse(c,101,51,13,4,stone);line(c,"M101 48V32",ink,1.3);
  }
}
function temple(c:C){
  for(const [x,y,w] of [[37,139,126],[43,133,114],[49,127,102]]){
    ellipse(c,x+w/2,y,w/2,6,"#ddcfb6");line(c,`M${x} ${y}v3q${w/2} 10 ${w} 0v-3`,"#b5ab95");
  }
  for(const [y,w,h] of [[125,83,23],[99,64,17],[78,44,12]]){
    piece(c,`M${100-w/2} ${y}v-${h}h${w}v${h}q-${w/2} 6 -${w} 0Z`,"#a45244");
    for(let i=0;i<8;i++)line(c,`M${102-w/2+i*w/8} ${y-2}v-${h-5}`,"#ecb463",1.25);
    piece(c,`M${92-w/2} ${y-h+2}Q82 ${y-h-2} 100 ${y-h-18}Q118 ${y-h-2} ${108+w/2} ${y-h+2}Q100 ${y-h+13} ${92-w/2} ${y-h+2}Z`,"#446c83");
  }
  ellipse(c,100,47,3,4,"#d7ad64");
}
export function paintArchitecture(c:C,stop:Stop){
  const [, , ,place,art]=stop;
  if(Object.hasOwn(arches,place))archBridge(c,place,arches[place]);
  else if(["海港大桥","金门大桥","布鲁克林大桥","四月二十五日大桥"].includes(place))steelBridge(c,place);
  else if(Object.hasOwn(pagodas,place))pagoda(c,place,...pagodas[place]);
  else if(art==="needle")needle(c,place);
  else if(place==="天坛祈年殿")temple(c);
  else return false;
  return true;
}
