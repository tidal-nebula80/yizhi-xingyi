import type { PaperPen } from "./paperPen";
import type { NewEdition } from "./newDateEditions";

const cream="#f9e9c9", ink="#796c84", terra="#cb9984", green="#a6bca2", blue="#b5ced4", rose="#e1b0a6";
function tag(p:PaperPen,x:number,y:number,text:string){
  p.at(x,y,()=>{p.path("M-11 0l4 -13 20 2 -2 12Z",cream);p.line("M-6 -13l1 11",.7);p.label(text,2,-4,4.3);});
}
function sprig(p:PaperPen,x:number,y:number){
  p.at(x,y,()=>{p.line("M0 0q2 -10 8 -20",1,ink);for(let i=0;i<3;i++){p.path(`M${2+i*2} ${-5-i*5} q-6 -1 -5 -6 q6 1 5 6Z`,green);p.path(`M${3+i*2} ${-7-i*5} q1 -5 6 -5 q-1 4 -6 5Z`,green);}});
}
export function drawKeepsake(kind:NewEdition,p:PaperPen){
  switch(kind){
    case "bakery":
      p.path("M22 161q-2 -11 3 -19l-2 -6 15 -2 -2 8q8 15 5 19Z","#e4cba4");p.line("M24 141l12 -1");sprig(p,28,138);tag(p,137,161,"6:30");break;
    case "florist":
      p.oval(43,153,7,4,green);p.oval(53,156,6,4,green);p.line("M47 152l17 -11 M55 154l7 -14",1.4);p.oval(143,156,8,3,terra);p.rect(136,150,14,6,terra);p.oval(143,150,7,2,cream);p.line("M147 156q9 4 13 -1");break;
    case "records":
      p.path("M27 161l23 -6 14 6 -23 8Z","#b3a6bc");p.oval(46,162,6,2.4,cream);tag(p,151,159,"45 rpm");break;
    case "pottery":
      p.oval(37,157,10,3.5,green);p.path("M30 154q-1 -6 3 -10l-1 -6 7 -1 -1 7q7 8 4 11Z",blue);p.line("M126 162l24 -9 M130 165l23 -8",1.7,terra);p.oval(152,152,3,1.7,ink);break;
    case "postoffice":
      p.path("M30 162l18 -6 10 5 -19 7Z",cream);p.line("M31 162l12 1 5 -7");p.rect(137,147,10,6,green);p.line("M138 149h6",.6);break;
    case "darkroom":
      p.path("M24 138l2 17q6 4 13 -1l1 -18Z",blue);p.oval(32,137,8,2.5,cream);p.line("M27 143h4 M27 148h3 M27 151h4");p.line("M136 160l20 -5",1.7);p.oval(157,154,4,1.6,terra);break;
    case "sewing":
      p.at(41,159,()=>{p.rect(-5,-9,11,10,terra);p.oval(0,-9,8,2.3,cream);p.oval(0,1,8,2.3,cream);p.line("M3 1q16 7 21 -2",.8,terra);});
      p.line("M135 161l19 -8",1.1);p.oval(154,153,2,1,blue);break;
    case "gelato":tag(p,156,155,"MENU");p.path("M26 135l5 18 7 -17Z",terra);p.oval(32,134,7,6,green);p.line("M28 142l6 4",.7);break;
    case "ramen":
      p.rect(140,132,10,13,terra);p.rect(141,128,8,4,cream);p.rect(152,136,7,10,cream);p.line("M155 137v-16 M158 136l3 -14",1.1);break;
    case "teahouse":
      p.rect(45,121,13,16,green);p.oval(51,121,6.5,2.2,cream);p.label("茶",51,132,5.5);sprig(p,132,150);break;
    case "glasshouse":
      p.line("M39 157l8 -15",2,terra);p.path("M45 144q-2 -7 5 -12l3 7 -4 6Z",blue);tag(p,136,151,"HERB");break;
    case "camp":
      p.at(87,161,()=>{p.line("M-10 1l20 -5 M-5 -4l17 5",3,terra);p.path("M-5 -4q-4 -5 1 -11l2 4 3 -9q8 13 3 16Z","#dfac76");});
      p.oval(38,157,7,2,blue);p.rect(32,150,12,7,blue);p.oval(38,150,6,1.8,cream);break;
    case "beacon":
      p.oval(41,149,8,6,terra);p.oval(41,149,4.4,3.1,cream);p.line("M34 146l3 2 M45 151l3 2",1.7,cream);p.line("M145 148v-10l7 3 -7 3",1,ink);break;
    case "observatory":
      p.path("M27 157l23 -6 16 7 -25 8Z",cream);p.line("M34 156l8 3 5 -4 6 2",.75);
      p.rect(137,149,11,10,blue);p.oval(142,149,5.5,2,ink);p.rect(148,148,11,10,blue);p.oval(154,148,5.5,2,ink);break;
    case "kitefield":
      p.path("M104 155l24 -7 17 7 -25 8Z",rose);p.line("M107 155l13 4 14 -4 M115 152l14 7",.8,cream);
      p.oval(122,150,4,3,terra);sprig(p,40,160);break;
    case "canal":
      p.line("M30 151v-13 M35 150l2 -18 M167 148v-15",1.1,green);p.oval(37,132,1.7,3.8,terra);p.oval(167,132,1.6,3.5,terra);p.line("M54 158q6 2 11 -1 M129 158q8 2 14 -1",.9,blue);break;
    case "gondola":
      p.line("M135 153v-29",2,terra);p.path("M124 122l20 -2 5 4 -5 4 -20 1Z",cream);p.label("↑ 860",135,126,4);
      p.path("M72 155q14 4 28 -2l2 2q-14 7 -28 3Z",blue);break;
    case "snowcabin":
      for(const [x,y] of [[153,150],[158,156],[150,159]]){p.rect(x-8,y-4,12,6,terra);p.oval(x-8,y-1,3,3,cream);}
      p.line("M35 154l18 -33 M41 155l19 -32",2,blue);break;
    case "carousel":
      tag(p,35,158,"ADMIT 2");p.line("M154 152v-27",1.5);p.path("M146 129q-5 -6 2 -11q-2 -8 7 -8q9 1 7 8q7 6 -1 10q-8 5 -15 1Z","#e6bec7");break;
  }
}

