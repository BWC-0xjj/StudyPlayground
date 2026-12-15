import {T,pi} from "./scene.js";

// Corners are [x,z,turn radius]. Start on the straight between last and first.
const courses = [
  {
    name:"いちごパーク", sky:0x83d8ff, fog:0xffe8fa, ground:0xffbad5, road:0x655485, rail:0xff3363,
    corners:[[54,-85,48],[-54,-85,48],[-54,85,48],[54,85,48]]
  },
  {
    name:"ミントリバー", sky:0x80eced, fog:0xd9fff9, ground:0x7fdeba, road:0x416485, rail:0x059982,
    corners:[[63,-78,33],[-30,-78,33],[-72,-28,32],[-31,17,28],[-72,78,26],[63,78,35]]
  },
  {
    name:"チョコのたに", sky:0xffc387, fog:0xffe6bf, ground:0xf1a870, road:0x634051, rail:0xe77727,
    corners:[[70,-74,26],[-70,-74,23],[-70,-18,22],[6,-18,21],[6,24,21],[-70,24,21],[-70,76,23],[70,76,26]],
    narrow:[[.18,.32],[.65,.79]]
  },
  {
    name:"ソーダのそら", sky:0x72bcff, fog:0xf7faff, ground:0xb4eaff, road:0x485aa0, rail:0x168de0,
    corners:[[72,-82,29],[-72,-82,26],[-72,-28,24],[-25,13,19],[-70,82,25],[72,82,24]],
    narrow:[[.42,.54]], hills:[[.17,.43,9],[.59,.89,12]], ramps:[.065,.76]
  },
  {
    name:"ほしぞらグミ", sky:0x403d90, fog:0xf6a6e5, ground:0x9955ac, road:0x39345e, rail:0xf348af,
    corners:[[77,-82,22],[-77,-82,16],[-77,-50,16],[17,-50,15],[17,-20,15],
      [-66,-20,15],[-66,13,16],[-25,41,16],[-66,82,16],[77,82,22]],
    narrow:[[.15,.22],[.48,.57],[.8,.9]], hills:[[.22,.47,7],[.55,.78,9]], ramps:[.047,.85]
  }
];

export function course(level) {
  const spec=courses[level-1];
  const {corners,narrow=[],hills=[],ramps=[]}=spec;
  const vertices=corners.map(([x,z])=>new T.Vector3(x,0,z));
  const sections=[];
  let length=0;
  const origin=new T.Vector3(vertices[0].x,0,0);
  let last=origin;
  function straight(end,heading) {
    const dir=end.clone().sub(last);
    const distance=dir.length();
    if(distance<.001) return;
    if(dir.dot(heading)<0) throw new Error("Overlapping turns in "+spec.name);
    sections.push({start:length,base:last,dir:dir.normalize(),curvature:0});
    length+=distance;
  }
  // Tangent lines and circular arcs share an exact heading at each join.
  vertices.forEach((v,i)=>{
    const a=v.clone().sub(vertices[(i+vertices.length-1)%vertices.length]).normalize();
    const b=vertices[(i+1)%vertices.length].clone().sub(v).normalize();
    const angle=a.angleTo(b);
    const radius=corners[i][2];
    const cut=radius*Math.tan(angle/2);
    const entry=v.clone().addScaledVector(a,-cut);
    straight(entry,a);
    const sign=Math.sign(a.z*b.x-a.x*b.z);
    const center=entry.clone().addScaledVector(new T.Vector3(a.z,0,-a.x),sign*radius);
    sections.push({start:length,base:entry,dir:a,curvature:sign/radius,center});
    length+=radius*angle;
    last=v.clone().addScaledVector(b,cut);
  });
  straight(origin,new T.Vector3(0,0,-1));
  const wrap=s=>((s%length)+length)%length;
  const up=new T.Vector3(0,1,0);
  function width(s) {
    const u=wrap(s)/length;
    const startDistance=Math.min(u,1-u)*length;
    if(startDistance<49) return 11-3*T.MathUtils.smoothstep(startDistance,22,49);
    for(const [a,b] of narrow) {
      if(u>a && u<b) return 8-2.65*T.MathUtils.smoothstep(Math.min(u-a,b-u),0,.034);
    }
    return 8;
  }
  const jumps=ramps.map(u=>u*length);
  function height(s) {
    const d=wrap(s),u=d/length;
    let y=0;
    for(const [a,b,h] of hills) {
      if(u>a && u<b) y+=h*Math.sin(pi*(u-a)/(b-a))**2;
    }
    for(const lip of jumps) {
      if(d>lip-12 && d<lip+9) y+=2.4*(1-(d<lip?(lip-d)/12:(d-lip)/9));
    }
    return y;
  }
  function track(s) {
    const d=wrap(s);
    let i=sections.length-1;
    while(i>0 && d<sections[i].start) i--;
    const {start,base,dir,curvature,center}=sections[i];
    const dist=d-start;
    const p=base.clone(), t=dir.clone();
    if(curvature) {
      p.sub(center).applyAxisAngle(up,dist*curvature).add(center);
      t.applyAxisAngle(up,dist*curvature);
    } else p.addScaledVector(dir,dist);
    p.y=height(s);
    return {p,curvature,yaw:Math.atan2(-t.x,-t.z),side:new T.Vector3(-t.z,0,t.x)};
  }
  function at(s,x=0) {
    const {p,side}=track(s);
    return p.addScaledVector(side,x);
  }
  function align(obj,s,x,y=0,tilt=false) {
    const {p,yaw,side}=track(s);
    obj.position.copy(p.addScaledVector(side,x));
    obj.position.y+=y;
    const pitch=tilt?Math.atan((height(s+1)-height(s-1))/2):0;
    obj.rotation.set(pitch,yaw,0,"YXZ");
    return obj;
  }
  return {...spec,length,wrap,width,jumps,height,track,at,align};
}
