type C = CanvasRenderingContext2D;

function silhouette(c:C,d:string,fill:string,edge:string,width=.7){
  const path=new Path2D(d);
  c.fillStyle=fill;c.fill(path,"evenodd");
  if(width){c.strokeStyle=edge;c.lineWidth=width;c.stroke(path);}
}
function pen(c:C,d:string,color:string,width=.75){
  c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(d));
}
function disc(c:C,x:number,y:number,r:number,color:string){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
}
function trees(c:C,x:number,y:number,n:number){
  for(let i=0;i<n;i++){
    const xx=x+i*5,yy=y+Math.sin(i*2.7)*1.6;
    disc(c,xx,yy,5+i%3,"#628879");disc(c,xx-1.6,yy-2,3.8,"#9bae89");
    pen(c,`M${xx} ${yy+1}v6`,"#726c57",.7);
  }
}

// Front elevation: the feet splay out below the first gallery and the open arch carries the deck.
function ironTower(c:C,tokyo:boolean){
  c.save();
  const iron=tokyo?"#bb4434":"#785347", light=tokyo?"#ef7450":"#bc8b65";
  const dark=tokyo?"#883c36":"#503e41";
  trees(c,19,143,12);trees(c,130,142,10);
  silhouette(c,"M18 155Q78 141 112 146L184 151 177 155 116 152 51 160Z","#c0c5a5","#858c75");
  c.translate(100,152);
  c.scale(tokyo?.84:.74,tokyo?1.06:1.10);
  c.translate(-100,-152);
  const levels=[[151,35,48],[134,26,38],[117,18,28],[101,13,20],[84,8.5,13],[63,5,8],[43,2.4,4.7],[29,1,2.1]];
  for(const side of [-1,1]){
    for(let i=0;i<levels.length-1;i++){
      const [y,a,b]=levels[i],[v,aa,bb]=levels[i+1];
      const xi=100+side*a,xo=100+side*b,ui=100+side*aa,uo=100+side*bb;
      const color=tokyo && [2,4,6].includes(i)?"#f5e8d7":iron;
      pen(c,`M${xi} ${y}L${ui} ${v} M${xo} ${y}L${uo} ${v}`,dark,i<3?2.45:1.55);
      pen(c,`M${xo} ${y}L${uo} ${v} M${xi} ${y}L${ui} ${v}`,color,i<3?1.5:.85);
      for(let j=0;j<3;j++){
        const f=j/3,g=(j+1)/3,mix=(a:number,b:number,q:number)=>a+(b-a)*q;
        const y0=mix(y,v,f),y1=mix(y,v,g),a0=mix(xi,ui,f),a1=mix(xi,ui,g),b0=mix(xo,uo,f),b1=mix(xo,uo,g);
        pen(c,`M${a0} ${y0} L${b1} ${y1} M${b0} ${y0} L${a1} ${y1} M${a1} ${y1} H${b1}`,color,i<3?.8:.52);
      }
    }
  }
  pen(c,"M63 150Q100 88 137 150 M66 150Q100 96 134 150",dark,1.3);
  for(let j=0;j<13;j++){
    const x=67+j*5.5,arch=119+((x-100)/34)**2*28;
    if(arch>120)pen(c,`M${x} 117 V${arch}`,light,.85);
  }
  if(tokyo){
    silhouette(c,"M75 100L125 100 122 108 78 108Z","#eed7bb",dark);
    pen(c,"M76 103h48 M81 106h37",iron,1.6);
    silhouette(c,"M95 50h10l2 5H93Z","#efe4ca",dark);
    pen(c,"M100 29V9",iron,1.8);pen(c,"M100 17v-6","#fff1d2",1.3);
  } else {
    for(const [x,y,w] of [[69,116,62],[85,83,30],[96,30,8]]){
      silhouette(c,`M${x} ${y}h${w}l-1 3h-${w-2}Z`,light,dark);
      pen(c,`M${x} ${y-1.7}h${w}`,dark,.85);
      for(let i=2;i<w;i+=3.8)pen(c,`M${x+i} ${y-1.7}v1.7`,iron,.5);
    }
    pen(c,"M100 30V13 M98.5 26h3 M99 21h2",dark,1);
    disc(c,100,16,1.2,light);
  }
  for(const x of [51,132])silhouette(c,`M${x} 151h17l2 4h-20Z`,"#c6af95",dark);
  c.restore();
}

function harbour(c:C){
  const sea=c.createLinearGradient(0,123,0,174);
  sea.addColorStop(0,"#82b2b1");sea.addColorStop(1,"#517f8c");
  const water=new Path2D("M4 141Q31 130 58 133Q103 138 144 129L197 125 194 155Q154 170 107 167Q43 164 5 152Z");
  c.fillStyle=sea;c.fill(water);
  for(let i=0;i<36;i++){
    const x=12+i*37%169,y=143+i*11%16;
    pen(c,`M${x} ${y}q4 -1 8 0`,i%3?"#a5cbca":"#d4dfcb",.7);
  }
  // Bennelong Point's stepped podium and the two separate banks of shells.
  silhouette(c,"M15 136L47 124 148 119 177 124 185 134 154 144 43 148Z","#c89970","#614e47");
  silhouette(c,"M15 136L43 142 154 139 185 132 184 138 153 148 42 152 15 145Z","#ab795e","#765748");
  for(let i=0;i<4;i++)pen(c,`M17 ${137+i*2.2}l26 7 110 -4 30 -9`,"#e3bf91",.7);
  const shell=(ax:number,ay:number,tx:number,ty:number,bx:number,by:number,shade:string)=>{
    const d=`M${ax} ${ay} Q${ax+(tx-ax)*.35} ${ty+13} ${tx} ${ty} Q${tx+(bx-tx)*.44} ${ty+9} ${bx} ${by}Z`;
    const shape=new Path2D(d),g=c.createLinearGradient(tx,ty,bx,by);
    g.addColorStop(0,"#fff9e6");g.addColorStop(.52,"#f1e5c7");g.addColorStop(1,shade);
    c.fillStyle=g;c.fill(shape);c.strokeStyle="#786f64";c.lineWidth=.85;c.stroke(shape);
    c.save();c.clip(shape);
    for(let i=1;i<8;i++){
      const f=i/8;
      pen(c,`M${bx} ${by} Q${ax+(tx-ax)*f} ${ty+5} ${ax+(tx-ax)*f} ${ty-9+5*f}`,"#b6ad98",.46);
    }
    c.restore();
  };
  silhouette(c,"M31 130Q39 104 61 113L155 109 173 125 145 134 50 138Z","#5c6868","#6b665a");
  for(let i=0;i<30;i++)pen(c,`M${42+i*4} 117l2 17`,"#b69f7e",.6);
  shell(75,125,98,63,131,119,"#a3a99e");
  shell(93,126,133,78,156,120,"#a4a89e");
  shell(112,126,160,91,170,119,"#9da8a2");
  shell(28,131,17,89,67,132,"#b0b4a8");
  shell(45,133,37,61,89,131,"#a1a79e");
  shell(70,132,62,43,112,128,"#a5a89b");
  // Opposing sails of the opera theatre open to the harbour on the right.
  shell(107,128,150,77,137,126,"#afb4a9");
  shell(128,127,178,93,155,126,"#a1ada6");
  shell(149,126,185,109,169,126,"#9daaa4");
  pen(c,"M27 133L145 129 176 122","#f9e9c5",2);
}

export function paintLandmark(c:C,art:string){
  switch(art){
    case "eiffel": ironTower(c,false);return true;
    case "ironred": ironTower(c,true);return true;
    case "opera": harbour(c);return true;
    default:return false;
  }
}
