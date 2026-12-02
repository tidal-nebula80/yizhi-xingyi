import type { PaperPen } from "./paperPen";

export type DrawPiece = (p: PaperPen, t: number) => void;
const linen="#fff0d2", honey="#dfb378", glaze="#a6cbc1", clay="#cf927b", plum="#ac8399", ink="#665878";
function table(p:PaperPen) {
  p.path("M31 147 L90 130 169 140 110 161Z",honey);
  p.path("M31 147 L110 161 110 167 31 153Z","#c49c78");
  p.path("M110 161 L169 140 169 146 110 167Z","#b58f74");
  p.line("M41 153v17 M156 149v16 M108 167v13",2.8);
}
function blossom(p:PaperPen,x:number,y:number,size:number,color:string) {
  for(let i=0;i<5;i++){
    const a=i*Math.PI*.4;
    p.oval(x+Math.cos(a)*size*.52,y+Math.sin(a)*size*.48,size*.48,size*.45,color);
  }
  p.oval(x,y,size*.32,size*.29,honey);
}
const bakery:DrawPiece=(p,t)=>{
  p.path("M29 145 V85 Q29 48 77 43 Q126 39 135 83 L135 137 84 154Z","#dcb696");
  p.path("M42 133 V92 Q42 65 78 61 Q108 62 117 90 V131Z","#78656a");
  for(let i=0;i<8;i++){
    const a=Math.PI+i*Math.PI/7;
    p.line(`M${79+40*Math.cos(a)} ${91+40*Math.sin(a)} l${10*Math.cos(a)} ${10*Math.sin(a)}`,1.2);
  }
  p.line("M32 105h9 M118 103h15 M35 119h6 M118 118h16");
  p.at(t*30,t*14,()=>{
    p.path("M56 120 L91 111 112 117 81 131Z","#c3a481");
    p.line("M91 126l52 17",4,honey);
    for(const [x,y] of [[68,119],[82,115],[91,121]]){
      p.path(`M${x-9} ${y} q-1 -7 8 -9 q12 -2 12 5 q-5 7 -20 4Z`,honey);
      p.line(`M${x-4} ${y-4} l3 1 m1 -4 l4 2`,1.2,linen);
    }
  });
  p.rect(30,142,51,7,"#be927b");p.label("BOULANGERIE",64,94,4.5);
};
const florist:DrawPiece=(p,t)=>{
  const colors=["#d88f9b","#ebba9e","#b9a6c1","#d99f9f","#e6bd83"];
  for(let i=0;i<7;i++){
    const x=40+i*20+(3-i)*10*t,y=74+Math.abs(i-3)*8-4*Math.sin(i*2);
    p.line(`M100 158 Q${x+10} 122 ${x} ${y}`,1.8,"#708d76");
    p.path(`M${x+3} ${y+24} q-13 -1 -14 -13 q13 1 14 13Z`,glaze);
    blossom(p,x,y,7+i%3,colors[i%5]);
  }
  p.path(`M${47+16*t} 108 L103 142 ${147-12*t} 104 113 171 96 181Z`,"#e4c8a2");
  p.path("M66 112 L103 142 96 179Z","#ecd7b4");
  p.line("M93 155q10 5 24 -5",3,plum);
  p.line("M105 154q-19 -18 -18 -5 q1 7 18 5 q15 -18 18 -10 q4 7 -18 10 l14 15 M105 154l-11 17",1.6,plum);
};
const records:DrawPiece=(p,t)=>{
  p.path("M29 131 L31 74 141 57 149 106Z","#a9c4bf");
  p.path("M36 115 L38 79 134 65 140 101Z","#e5d5b9");
  p.label("SIDE  A",77,89,6);p.line("M56 94l42 -6",.8);
  p.path("M27 129 L135 108 172 130 66 155Z",honey);
  p.path("M27 129 L66 155 172 130 172 141 66 168 27 141Z","#ba947a");
  p.oval(92,129,43,12,"#59566d");
  for(let i=1;i<4;i++)p.line(`M${92-i*10} 130 a${i*10} ${i*2.6} 0 1 1 ${i*20} 0`,.55,"#bab1b9");
  p.oval(92,129,11,3.8,"#d9969e");
  const a=t*Math.PI*1.8;p.oval(92+6*Math.cos(a),129+2*Math.sin(a),1.4,.8,linen);
  p.oval(142,122,5,2.6,linen);p.line(`M142 122 l${-3-t*10} 9 l${-2-t*9} 5`,2.6,ink);
  p.oval(140-21*t,137,3.8,1.8,linen);
};
const pottery:DrawPiece=(p,t)=>{
  p.path("M50 149 L135 143 151 151 65 163Z",honey);
  p.line("M59 156v18 M139 154v17",3);p.oval(96,147,37,10,glaze);
  p.oval(96,143,33,8,"#c8c4b4");
  const top=119-37*t,neck=15-6*t;
  p.path(`M74 139 Q64 129 76 ${top+13} Q${95-neck} ${top+7} ${96-neck} ${top} L${96+neck} ${top} Q${98+neck} ${top+14} 116 122 Q131 141 100 145 Q82 146 74 139Z`,clay);
  p.oval(96,top,neck,3,"#a87869");
  for(let i=0;i<3;i++)p.line(`M78 ${132+i*3} q18 6 37 -1`,.7,"#976f68");
  p.rect(135,134,14,9,linen);p.line("M140 137l10 -26 M144 136l12 -19",1.8,honey);
};
const postoffice:DrawPiece=(p,t)=>{
  table(p);p.path("M39 140 L103 122 135 137 72 155Z",linen);
  p.line("M88 137l11 7 M103 136l11 -3 M106 139l10 -3");p.rect(104,128,8,6,glaze);
  p.rect(129,107,25,12,ink);p.rect(127,116,29,5,plum);
  const strike=Math.sin(Math.PI*t);
  p.at(79,96+39*strike,()=>{
    p.oval(0,0,15,4,honey);p.rect(-15,-6,30,6,honey);
    p.path("M-6 -7 Q-1 -16 -6 -26 Q-15 -32 -10 -38 Q0 -47 11 -38 Q16 -31 6 -26 Q1 -16 6 -7Z","#ae8268");
    p.line("M-9 -35q4 -5 8 -4",1.2,linen);
  });
  if(t>.48){p.oval(76,141,10,3.5,"#d9b6a5");p.label("POST",76,142,4);}
};
const darkroom:DrawPiece=(p,t)=>{
  p.rect(48,66,9,75,ink);p.rect(41,138,42,6,"#b1a499");
  p.path("M48 62l53 -3 7 7 -2 16 -38 2 -9 -12 -11 0Z","#8b8998");
  p.rect(75,82,22,8,ink);p.oval(86,92,9,3.5,"#c89999");
  p.line("M58 66h35 M60 69h25");p.oval(45,103,7,7,"#aaaaae");
  p.path("M37 142 L116 126 160 145 77 167Z","#a791a2");
  p.path("M44 142 L115 130 152 145 78 161Z","#cab3ac");
  p.path("M60 143 L107 133 133 145 87 156Z",linen);
  if(t>.03){p.path(`M66 144 l12 -${6*t} 10 ${2*t} 12 -${8*t} 22 8 -34 8Z`,`hsl(160 18% ${90-t*32}%)`);p.oval(104,138,3,1.6,"#e6c59d");}
  p.line("M135 133l17 -17 q4 -3 5 0 l-16 19",1.6);
};
const sewing:DrawPiece=(p,t)=>{
  table(p);p.path("M53 136 L123 124 148 134 76 148Z","#93b6aa");
  p.path("M65 131 L69 95 Q67 80 84 79 L119 80 Q132 79 132 91 L129 125 108 131 110 102 Q108 95 99 96 L84 98 81 111 67 111Z","#83aaa0");
  p.oval(134,97,9,18,ink);p.oval(134,97,5,13,linen);
  const a=t*Math.PI*2.5;p.line(`M134 97l${4*Math.cos(a)} ${11*Math.sin(a)}`,1.8);
  p.rect(94,69,8,10,plum);p.line("M97 69v-4 M95 76L74 86 74 112",1);
  p.path(`M${54+12*t} 130 l24 -5 18 9 -24 6Z`,"#dda4aa");
  p.line("M73 110v20h8",1.8);for(let i=0;i<1+6*t;i++)p.line(`M${76+i*2} ${133-i*.36} l1 -.3`,.9);
  p.line("M89 88q10 -7 22 -1",1.2,linen);
};
export const workshopPaper={bakery,florist,records,pottery,postoffice,darkroom,sewing};
