import type { Activity, Stop } from "./places";
import { actions } from "./actions";

type Gesture = "tide" | "breeze" | "rail" | "turn" | "pour" | "throw" | "open" | "lift" | "shine" | "fit";
const gestures: Record<Activity, Gesture> = {
  boat:"tide", ferry:"tide", gondola:"tide", raft:"tide", reflection:"tide", wave:"tide", fish:"tide", board:"tide",
  flag:"breeze", star:"breeze", petal:"breeze", leaf:"breeze", cloud:"breeze", gull:"breeze", snow:"breeze",
  train:"rail", tram:"rail", cabin:"rail", bike:"rail", wheel:"turn", waterwheel:"turn", film:"turn", bell:"turn",
  tea:"pour", bowl:"pour", drop:"pour", ball:"throw", shuttle:"throw", disc:"throw", dice:"throw", coin:"throw",
  fan:"open", flower:"open", book:"open", mat:"open", panda:"lift", cat:"lift", basket:"lift", bucket:"lift",
  case:"lift", letter:"lift", ticket:"lift", shellpiece:"lift", lantern:"shine", flame:"shine", moon:"shine",
  sun:"shine", camera:"shine", music:"shine", spot:"shine", rubbing:"fit", painting:"fit", ring:"fit",
  bead:"fit", key:"fit", puzzle:"fit", blockpiece:"fit",
};

export function journeyPose(stop:Stop, t:number) {
  const [, , , , art, activity]=stop;
  const gesture=gestures[activity];
  const [dx,dy,angle]=actions[activity].motion;
  const arc=Math.sin(t*Math.PI), wave=Math.sin(t*Math.PI*2);
  const sky=["sun","moon","cloud","star","gull","snow","petal"].includes(activity);
  let x=sky?145:65, y=sky?54:157;
  let sx=1, sy=1, spin=angle*t;
  if(activity==="wheel" || activity==="waterwheel"){
    x=8+(activity==="wheel"?57:72)*1.64;
    y=40+(activity==="wheel"?37:49)*1.64;
  }
  if(art==="cable" && activity==="cabin"){
    x=50+91*t;
    // The top of the illustrated hanger rides the upper cable.
    y=40+48*1.64-(x-8-5*1.64)*.32+17;
    spin=2.2*wave;
  } else {
    x+=dx*t; y+=dy*t;
    switch(gesture){
      case "tide": x+=19*t; y-=2.7*arc; spin+=4*wave; break;
      case "breeze": x+=7*wave; y-=4*arc; spin+=14*wave; break;
      case "rail": x+=15*t; y-=arc*.65; break;
      case "turn": if(activity==="bell")spin=27*Math.sin(t*Math.PI*3)*Math.pow(1-t,.7); break;
      case "pour": y-=activity==="drop"?0:5*arc; spin+=activity==="drop"?0:-16*arc; sy+=.12*arc; break;
      case "throw": y-=(activity==="dice"?10:21)*arc; spin+=activity==="dice"?145*t:18*arc; break;
      case "open": sx=.66+.34*t; sy=.94+.06*t; break;
      case "lift": y-=8*arc; spin-=5*arc; break;
      case "fit": y-=5*arc; spin-=8*arc; break;
      case "shine": sy+=.07*arc; break;
    }
  }
  return {x,y,sx,sy,spin,gesture};
}

export function paintResponse(ctx:CanvasRenderingContext2D,stop:Stop,t:number,pose:ReturnType<typeof journeyPose>){
  const activity=stop[5];
  ctx.save();
  ctx.translate(pose.x,pose.y);
  const breath=Math.sin(Math.PI*t);
  ctx.lineWidth=.85;
  if(pose.gesture==="tide" || activity==="drop"){
    ctx.strokeStyle="#659a9b"; ctx.globalAlpha=.46+.25*breath;
    for(let i=0;i<3;i++){
      ctx.beginPath();ctx.ellipse(-4-i*5,9+i*2,8+i*5+5*t,1.3+i*.55,0,.1*Math.PI,.94*Math.PI);ctx.stroke();
    }
  } else if(pose.gesture==="shine" && t>0){
    ctx.globalAlpha=(activity==="camera"?breath:t)*.75;
    ctx.strokeStyle="#c88a44";
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      ctx.beginPath();ctx.moveTo(Math.cos(a)*12,Math.sin(a)*12);ctx.lineTo(Math.cos(a)*(14+4*breath),Math.sin(a)*(14+4*breath));ctx.stroke();
    }
  } else if(pose.gesture==="pour"){
    ctx.globalAlpha=.67*t;ctx.strokeStyle="#9f8275";
    for(let i=0;i<2;i++){
      ctx.beginPath();ctx.moveTo(-5+i*7,-9);ctx.bezierCurveTo(-11+i*8,-14,-1+i*8,-16,-6+i*7,-21-2*breath);ctx.stroke();
    }
  } else if(pose.gesture==="throw"){
    ctx.fillStyle="rgba(89,71,72,.19)";
    ctx.beginPath();ctx.ellipse(0,13+17*breath,8-3*breath,1.8,0,0,2*Math.PI);ctx.fill();
  }
  ctx.restore();
}
