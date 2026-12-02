import type { Stop } from "./places";
type C=CanvasRenderingContext2D;

function piece(c:C,d:string,fill:string,ink="#654f4c",width=.78){
  const path=new Path2D(d);c.fillStyle=fill;c.fill(path,"evenodd");
  c.strokeStyle=ink;c.lineWidth=width;c.stroke(path);
}
function line(c:C,d:string,color:string,width=1){c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(d));}
function ellipse(c:C,x:number,y:number,rx:number,ry:number,color:string,edge:string){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill();c.strokeStyle=edge;c.lineWidth=.85;c.stroke();
}
function bench(c:C){
  piece(c,"M18 127L61 118 181 121 150 136Z","#d3aa7c");
  piece(c,"M18 127L150 136 181 121v6l-31 16 -132 -10Z","#ad805e");
  for(const x of [25,139])piece(c,`M${x} 133h6l-2 17h-5Z`,"#9f775e");
  line(c,"M36 127q35 -4 57 1m11 1l27 2","#ac8967",.72);
}
function jar(c:C,x:number,y:number,h:number,color:string){
  c.save();c.translate(x,y);
  piece(c,`M-8 0q-2 -2 -1 -5v-${h-9}l5 -3v-4h8v4l5 3v${h-6}q-2 4 -17 2Z`,color);
  piece(c,`M-5 -${h+3}h10v4h-10Z`,"#ab9478");
  piece(c,`M-7 -${h*.6}h14v8h-14Z`,"#f7e9ca");
  line(c,`M-4 -${h*.6-3}h8m-7 2h5`,"#9d876f",.7);c.restore();
}
function bouquet(c:C,x:number,y:number,colour:string){
  c.save();c.translate(x,y);
  for(let i=0;i<7;i++){
    const dx=(i-3)*3,dy=-20-i%3*3;
    line(c,`M0 0Q${dx*.5} -12 ${dx} ${dy}`,"#71977c",1);
    ellipse(c,dx,dy,3,2.7,colour,"#a37872");ellipse(c,dx+.5,dy-.5,.8,.8,"#edcc88","#c2a878");
  }
  piece(c,"M-7 -6l13 -2l-1 12l-9 1Z","#9aaeb0");c.restore();
}
function worktop(c:C,stop:Stop){
  const action=stop[5],place=stop[3];
  bench(c);
  if(action==="ring"){
    // Horn, step and flared foot of a jeweller's bench anvil.
    piece(c,"M40 107L59 106 63 101 104 103 104 108 90 112 86 119 95 122 95 126 60 124 59 121 69 117 67 112 53 112Z","#778889");
    piece(c,"M62 101l8 -4 39 2 -5 4Z","#bcc9c3");
    piece(c,"M114 121l40 -25 4 4 -39 27Z","#adb7b4");
    for(let i=0;i<9;i++)line(c,`M${122+i*3.2} ${118-i*2.1}l2 3`,"#777c7d",.6);
    piece(c,"M48 128l22 -15 2 3 -22 15Z","#b78b60");
    piece(c,"M64 113l5 -6 12 7 -4 6Z","#839495");
    ellipse(c,99,124,5.5,2.5,"#dbca93","#8f7447");ellipse(c,99,124,3.8,1.3,"#cfaa86","#a48b56");
  } else if(action==="key"){
    piece(c,"M40 113l52 -8 16 15 -52 10 -15 -3Z","#ac684c");
    line(c,"M46 114l43 -6 12 11 -44 8Z","#e3b891",1.3);
    for(let i=0;i<9;i++)line(c,`M${51+i*4.4} ${114-i*.5}l1 .8`,"#794f42",.6);
    piece(c,"M127 121l17 -27 4 2 -16 28Z","#a87559");line(c,"M145 96l5 -9","#777f7e",1.3);
    ellipse(c,111,118,6,3,"#cfbd89","#9a855e");
  } else if(action==="drop"){
    jar(c,58,119,29,"#c49b63");jar(c,85,123,17,"#9ebcb0");jar(c,124,118,24,"#bca1ae");
    piece(c,"M137 126l18 -25 2 2 -14 27Z","#f6e8cb");line(c,"M150 91l-11 23","#808989",2);
  } else if(action==="bead"){
    piece(c,"M33 115l90 -5 21 13 -98 8Z","#c0a99e");
    for(let i=0;i<16;i++){
      const a=i/16*5.4;ellipse(c,91+29*Math.cos(a),118+6*Math.sin(a),2.7,2.4,["#bd9290","#8bb3ad","#dbbd7b"][i%3],"#7c7774");
    }
    line(c,"M112 125q18 5 35 -7","#795e61");
  } else if(action==="blockpiece"){
    piece(c,"M51 111l44 -6 22 9 -46 7Z","#ddb381");
    for(const x of [56,70,96,109])piece(c,`M${x} 115h4l-2 15h-4Z`,"#af815d");
    piece(c,"M131 119l17 -12 7 4 -18 13Z","#966f52");
    for(let i=0;i<3;i++)line(c,`M${39+i*5} 124q-5 -6 2 -6q6 2 1 4`,"#b28b64",.8);
  } else if(action==="music" || place.includes("唱片")){
    piece(c,"M35 113l76 -8 20 13 -79 10Z","#b08266");
    ellipse(c,78,115,22,6,"#536266","#484c4e");ellipse(c,78,115,6,2,"#dda88b","#806e61");
    line(c,"M111 111l-3 6 -17 2","#d7c8a9",2.4);
    for(let i=0;i<3;i++)piece(c,`M${135+i*4} 117l-4 -25 17 -2 6 24Z`,["#b78680","#98aaa2","#d5ae78"][i]);
  } else if(action==="camera"){
    piece(c,"M48 113l-1 -23 15 -2 4 -6 15 1 5 5 17 1 2 24 -46 6Z","#5f706e");
    piece(c,"M47 90l55 -2 1 6 -56 3Z","#bbc1b7");
    ellipse(c,77,102,12,10,"#444e50","#c4bd9f");ellipse(c,77,102,7,6,"#90aaad","#4a595a");
    line(c,"M104 95q21 4 17 21q-4 9 -17 6","#95765b",2);
    piece(c,"M126 120l20 -4 11 5 -19 6Z","#f7e6bd");
  } else if(action==="letter" || action==="rubbing" || action==="painting"){
    for(let i=0;i<3;i++)piece(c,`M${39+i*4} ${113+i*3}l55 -6 22 10 -59 7Z`,i===2?"#f5e8cb":"#d7c7af");
    line(c,"M65 118l23 -3m-19 6l12 -2","#a78377",.85);
    jar(c,137,118,13,"#687e83");line(c,"M130 111l19 -25","#976e50",2);
  } else if(action==="puzzle"){
    piece(c,"M37 117l66 -7 33 12 -69 8Z","#aac2b2");
    for(let i=0;i<5;i++)line(c,`M${48+i*12} ${117-i}q3 1 4 3q-2 4 4 3l8 3`,"#718c82",.8);
  } else {
    jar(c,62,118,23,"#d4ad8c");jar(c,86,121,16,"#9eb4ad");jar(c,121,117,25,"#b49391");
  }
}

function counter(c:C,stop:Stop){
  const place=stop[3], flowers=/花墟|花卉|花店|花市/.test(place), fish=/海鲜|黑门/.test(place);
  const spice=/香料|乍都乍|大巴扎|哈利利/.test(place),night=/夜市|深夜|唐人街/.test(place);
  const awning=flowers?"#ad7f88":fish?"#749ea3":spice?"#b78062":"#bf7764";
  piece(c,"M31 143l-2 -65h4l3 65Z M166 143V77h4v66Z","#ad896b");
  piece(c,"M20 78l14 -23 122 -4 23 22Z",awning);
  for(let i=0;i<9;i++){
    const x=22+i*17.4;
    piece(c,`M${x} 78l12 -23 7 -.23 -9 23Z`,i%2?"#ddc9aa":"#f2dfbc",awning,.45);
  }
  piece(c,"M18 79l159 -5v8q-8 4 -17 -1q-10 5 -19 1q-11 5 -19 1q-10 5 -19 1q-11 5 -20 1q-11 5 -20 0q-12 6 -21 1q-12 5 -23 0Z",awning);
  bench(c);
  if(flowers){
    for(let i=0;i<5;i++)bouquet(c,42+25*i,124-i%2*4,["#c37783","#d4af60","#d89da6","#d9c6a9","#af86a7"][i]);
  } else if(fish){
    for(let i=0;i<4;i++){const x=46+i*29;
      piece(c,`M${x-13} 121q12 -10 23 -4l7 -6 -1 12 -7 -3q-13 9 -22 1Z`,"#9fbbb8");}
  } else if(spice){
    for(let i=0;i<6;i++){const x=40+i*21;
      piece(c,`M${x-10} 120q5 -9 10 -16q6 7 11 16Z`,["#b99051","#b36647","#d3b167"][i%3]);
      ellipse(c,x,121,11,2.3,"#bf9c71","#907455");}
  } else if(/唱片|相机/.test(place)){worktop(c,stop);}
  else if(/栗子|麻花|早点|早茶|馄饨|夜市|永康街|太平老街/.test(place)){
    ellipse(c,62,119,21,6,"#ac805b","#70584b");ellipse(c,62,116,21,5,"#d7b487","#84654d");
    for(let i=0;i<5;i++)ellipse(c,48+i*6,115-i%2*3,3.8,3,"#e7cc9d","#b0916e");
    for(let i=0;i<3;i++){const x=101+19*i;piece(c,`M${x-9} 118q9 -5 18 -1q-1 10 -9 10q-8 -1 -9 -9Z`,"#b3c5b7");}
    if(night)for(const x of [46,149]){line(c,`M${x} 82v7`,"#866e52");ellipse(c,x,94,5,7,"#daae69","#a47d56");}
  } else {
    for(let i=0;i<12;i++){
      const x=44+(i%6)*19+(i>5?4:0),y=112+Math.floor(i/6)*7;
      ellipse(c,x,y,6,5,["#aeb773","#c59463","#cb8c76"][i%3],"#9a8066");
    }
  }
}

export function paintTrade(c:C,stop:Stop){
  const art=stop[4],activity=stop[5],place=stop[3];
  if(art==="workshop" || /调香室|证件照相馆|唱片收纳架|二手相机柜台|唱片跳蚤市场/.test(place)){
    worktop(c,stop);return true;
  }
  if(art==="stall"||art==="market"){counter(c,stop);return true;}
  if(art==="teatable"){
    bench(c);
    if(activity==="flame"){
      for(const x of [62,123]){ellipse(c,x,120,19,4,"#e9dfc5","#8b9386");ellipse(c,x,120,13,2.7,"#c6b791","#a39979");}
      piece(c,"M92 114V88h6v26Z","#f0dbaf");line(c,"M95 88v-3","#735748",.9);
    }else{
      jar(c,133,117,15,"#a1aca2");
      for(const x of [57,88]){ellipse(c,x,123,13,3,"#dfd1b2","#99897a");piece(c,`M${x-9} 115q8 -3 17 -1q-1 12 -9 11q-7 0 -8 -10Z`,"#a8c0b9");ellipse(c,x,115,8,2,"#a07857","#968372");}
    }
    return true;
  }
  return false;
}
