import {T,pi,clamp,environment} from "./scene.js";
import {course} from "./courses.js?v=4";

// Share a single billboard texture per pickup, even on the longer tracks.
function pickupArt(kind,keep) {
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=128;
  const ctx=canvas.getContext("2d");
  const coin=kind==="coin", shield=kind==="shield";
  const gradient=ctx.createLinearGradient(0,8,0,120);
  gradient.addColorStop(0,coin?"#fff79e":shield?"#79faff":"#ff99dc");
  gradient.addColorStop(1,coin?"#ff9a0a":shield?"#2063ea":"#9b21bc");
  ctx.lineJoin="round";
  ctx.fillStyle=gradient;
  ctx.beginPath();
  ctx.arc(64,64,54,0,pi*2);
  ctx.fill();
  ctx.lineWidth=10;
  ctx.strokeStyle="white";
  ctx.stroke();
  ctx.lineWidth=5;
  ctx.strokeStyle=coin?"#de7810":shield?"#103ca2":"#832684";
  ctx.stroke();
  ctx.beginPath();
  ctx.fillStyle="white";
  if(coin) {
    for(let i=0;i<10;i++){
      const a=i*pi/5-pi/2,r=i%2?17:37;
      ctx.lineTo(64+r*Math.cos(a),64+r*Math.sin(a));
    }
    ctx.closePath();
    ctx.fillStyle="#fff5a4";
    ctx.fill();
    ctx.stroke();
  } else if(shield) {
    ctx.moveTo(64,23);
    ctx.lineTo(96,37);
    ctx.quadraticCurveTo(98,85,64,104);
    ctx.quadraticCurveTo(30,85,32,37);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle="#359afb";
    ctx.beginPath();
    ctx.moveTo(64,35);
    ctx.lineTo(86,44);
    ctx.quadraticCurveTo(85,72,64,92);
    ctx.fill();
  } else {
    ctx.strokeStyle="white";
    ctx.lineWidth=18;
    ctx.moveTo(40,32);
    ctx.lineTo(40,66);
    ctx.arc(64,66,24,pi,0,true);
    ctx.lineTo(88,32);
    ctx.stroke();
    ctx.fillStyle="#ffe34f";
    ctx.fillRect(31,30,18,15);
    ctx.fillRect(79,30,18,15);
  }
  const map=keep(new T.CanvasTexture(canvas));
  map.colorSpace=T.SRGBColorSpace;
  return keep(new T.SpriteMaterial({map,transparent:true,depthWrite:false}));
}

export function race(level) {
  const route = course(level);
  const {track,at,align,wrap,length,height,width,jumps}=route;
  const env = environment(route.sky);
  const {scene,camera,group,mesh,box,ball,cylinder,donut,shadow,batch} = env;
  scene.fog = new T.Fog(route.fog,54,172);
  const mint = 0x15daca, berry = 0xff3363, lemon = 0xffcd35, grape = 0x9151dc;
  const cream = 0xfff6df, cocoa = 0x47264d;
  const candy = [mint,berry,lemon,grape,0x37a5ff,0xff792c];
  const scenery = group();
  const laps = level < 3 ? 2 : 3;
  const final = laps*length;
  const steps = Math.ceil(length/4)*2, stride = length/steps;
  const verts = [], indices = [];
  const samples=[];
  for (let i=0;i<=steps;i++) {
    const s=i*stride;
    samples.push(at(s));
    for (const dir of [-1,1]) verts.push(...at(s,dir*width(s)).toArray());
    const j=2*i;
    if(i<steps) indices.push(j,j+1,j+2,j+1,j+3,j+2);
  }
  const road = new T.BufferGeometry();
  road.setAttribute("position",new T.Float32BufferAttribute(verts,3));
  road.setIndex(indices);
  road.computeVertexNormals();
  mesh(scene,road,route.road,0,0,0);
  box(scenery,route.ground,0,-.53,0,460,1,460);
  // Keep tall decorations clear of the opposite side of a hairpin.
  function clearOfRoad(p,r) {
    return samples.every((q,i)=>(p.x-q.x)**2+(p.z-q.z)**2>(width(i*stride)+r)**2);
  }
  for(let i=0;i<steps;i++) {
    const s = stride*i;
    const w=width(s);
    const ramp=jumps.some(lip=>s>=lip-12 && s<lip);
    if(ramp) {
      const mark=align(group(scenery),s,0,.065,true);
      box(mark,lemon,0,0,0,w*1.91,.08,stride+.08);
      if(i%2===0) for(const dir of [-1,1]) {
        box(mark,berry,dir*2,.07,0,4.5,.03,.8).rotation.y=-dir*.38;
      }
    }
    for (const dir of [-1,1]) {
      const post = group(scenery);
      const a=at(s,dir*w), b=at(s+stride,dir*width(s+stride));
      post.position.lerpVectors(a,b,.5);
      post.lookAt(b);
      const dz=a.distanceTo(b);
      box(post,i%2 ? cream : route.rail,0,.31,0,.66,.62,dz+.18);
      box(post,cream,0,.68,0,.72,.14,dz+.2);
      if(a.y>.1) box(scenery,route.rail,a.x,a.y/2-.1,a.z,.65,a.y+.3,.65);
      if(i%4===0 && !ramp) {
        const dash=align(group(scenery),s,dir*w/3,.035,true);
        box(dash,cream,0,0,0,.14,.025,2.6);
      }
      const turn=track(s).curvature;
      if(Math.abs(turn)>.04 && Math.sign(turn)===dir && i%4===0) {
        const sign=align(group(scenery),s,dir*(w+.45));
        box(sign,cocoa,0,1.63,0,2.35,1.85,.14);
        for(const dy of [-1,1]) box(sign,lemon,0,1.63+dy*.34,.1,1.4,.32,.1).rotation.z=dir*dy*.56;
      }
      const verge=Math.max(w+3.25,11.6);
      if(i%5===0 && clearOfRoad(at(s,dir*verge),2.3)) {
        const sweet = group(scenery);
        align(sweet,s,dir*verge);
        cylinder(sweet,cream,0,2,0,.17,4,.17);
        const tint = candy[(i+dir+1)%6];
        if(level===2) {
          for(let j=0;j<4;j++) cylinder(sweet,j%2 ? mint : cream,0,3.6+j*.7,0,1.8-j*.3,.74,1.8-j*.3);
          ball(sweet,0x147f4b,.35,6.3,0,.37,.85,.14).rotation.z=-.65;
        } else if(level===3) {
          for(let j=0;j<3;j++) for(let k=0;k<2;k++)
            box(sweet,j%2?0x884225:cocoa,k*1.35-.675,3.21+j*1.39,0,1.28,1.31,.91);
          box(sweet,lemon,0,3.65,0,2.87,1.91,.98);
        } else if(level===4) {
          ball(sweet,0x37a5ff,0,4.8,0,1.6,2,1.6);
          cylinder(sweet,cream,0,4.8,0,1.64,.52,1.64);
          ball(sweet,cream,-.73,5.8,1.03,.25,.42,.2);
        } else if(level===5) {
          for(let j=0;j<5;j++) {
            const angle=2*pi*j/5;
            ball(sweet,i%2?lemon:0xff87c7,Math.sin(angle)*.87,4.6+Math.cos(angle)*.87,0,.57,1.1,.53).rotation.z=-angle;
          }
        } else if (i%3===0) {
          donut(sweet,tint,0,4.4,0,1.4);
          for(let k=0;k<10;k++) {
            box(sweet,cream,1.4*Math.cos(k*.628),4.4+1.4*Math.sin(k*.628),.4,.15,.43,.12).rotation.z=k;
          }
        } else {
          for(let k=0;k<3;k++) ball(sweet,k===1?cream:tint,0,3.55+.78*k,0,1.7-.27*k,.8,1.7-.27*k);
          ball(sweet,berry,0,5.98,0,.38);
        }
      }
      if (i%12===0 && clearOfRoad(at(s,dir*22),6)) {
        const cake = align(group(scenery),s,dir*22);
        const h = 5 + (i%7);
        cylinder(cake,level===3?cocoa:route.rail,0,h/2,0,5,h,5);
        cylinder(cake,cream,0,h,0,5.1,1.4,5.1);
        cylinder(cake,candy[(i/12)%6],0,h+1,0,4,1,4);
        for(let j=0;j<8;j++) ball(cake,cream,3*Math.cos(j*pi/4),h+1.8,3*Math.sin(j*pi/4),1.05);
        ball(cake,berry,0,h+2.6,0,1.6);
      }
    }
  }
  for(let i=0;i<24;i++){
    const cloud = align(group(scenery),i*length/24,32+(i%3)*9,13+(i%7)*2);
    if(jumps.length) cloud.position.y=29+(i%7)*2;
    for (let j=-1;j<2;j++) ball(cloud,level===5?0xffdbef:0xffffff,j*4,-Math.abs(j),0,5,3,4);
  }
  const goal = align(group(scenery),0,0);
  goal.scale.x=width(0)/8;
  for(let i=-1;i<=1;i+=2) cylinder(goal,berry,i*7.84,3.7,0,.4,7.4,.4);
  for(let i=0;i<16;i++) for(let j=0;j<2;j++) {
    const color = (i+j)%2 ? cream : cocoa;
    box(goal,color,i-7.5,.02,-j,1,.02,1);
    box(goal,color,i-7.5,6.6+j,0,1,1,.6);
  }
  for(let i=0;i<4;i++) {
    const gate = align(group(scenery),length*(.13+.25*i),0);
    donut(gate,candy[(level+i)%6],0,0,0,11,12,3);
    donut(gate,cream,0,0,-1.3,11,12,2);
  }
  batch(scenery);

  function kart(color,num) {
    const car = group();
    shadow(car,0,.025,0,1.58,1.85);
    const chassis = group(car);
    const body = group(chassis);
    box(body,color,0,.58,0,2.02,.66,2.86);
    ball(body,color,0,.8,-.14,1.14,.54,1.65);
    box(body,cream,0,.49,1.48,1.93,.22,.16);
    box(body,cocoa,0,.76,1.49,.74,.38,.13);
    for(const side of [-1,1]) {
      for(const z of [-.91,.89]){
        cylinder(body,0x251f35,side*1.02,.49,z,.49,.54,.49).rotation.z=pi/2;
        cylinder(body,lemon,side*1.3,.49,z,.26,.04,.26).rotation.z=pi/2;
      }
      ball(body,0xffc844,.73*side,.78,1.47,.21,.16,.12);
      box(body,cocoa,.69*side,1.15,1.14,.12,.6,.13);
      cylinder(body,0xcad4e1,.52*side,.36,1.53,.18,.35,.18).rotation.x=pi/2;
      cylinder(body,cocoa,.52*side,.36,1.72,.13,.02,.13).rotation.x=pi/2;
    }
    box(body,color,0,1.45,1.19,2.42,.18,.56);
    box(body,cream,0,1.46,1.2,.34,.19,.56);
    // A little pudding driver with a striped helmet and a cherry.
    ball(body,cream,0,1.64,0,.72,.67,.69);
    ball(body,color,0,1.91,0,.76,.59,.73);
    ball(body,cream,0,1.94,0,.18,.61,.76);
    ball(body,berry,0,2.58,0,.24);
    ball(body,0x36b56c,.14,2.82,0,.23,.09,.1).rotation.z=.45;
    const jets = [-1,1].map(d=>ball(chassis,0x36faff,d*.52,.37,1.89,.13,.13,.54));
    return {car,chassis,body,jets,s:-20+num*5,x:num===0?0:(num%2?5:-5),speed:0,num,air:0,vy:0};
  }
  const cars = Array.from({length:[4,4,5,5,6][level-1]},(_,i)=>kart(candy[(i+1)%6],i));
  const leadPace = [28.5,29.4,30.5,31,32.8][level-1];
  const rivals = cars.slice(1);
  for (const rival of rivals) {
    rival.pace=leadPace-(rivals.length-rival.num)*2;
    rival.boostIn=4+rival.num*1.7;
    rival.turbo=0;
  }
  const me = cars[0];
  const items = [];
  for(let i=0;i<18;i++) {
    const s = 18+(length-54)*i/17;
    const boost = i%2===0;
    let lane=(i+level)%3-1;
    if(boost && lane===0 && (level===1 || level===5)) lane=i%12<6 ? 1 : -1;
    const x=lane*(width(s)-3.1);
    const model = align(group(),s,x,0,true);
    if(jumps.some(lip=>s>lip-16 && s<lip+7)) continue;
    if(boost) {
      box(model,0x21efe2,0,.055,0,3.6,.06,5);
      for (const z of [-1,1]) for(const d of [-1,1]) {
        box(model,cream,d*.68,.105,z,1.68,.03,.45).rotation.y=-d*.52;
      }
    } else {
      cylinder(model,cocoa,0,.25,0,1.05,.5,1.05);
      ball(model,0xff9441,0,.55,0,1,.72,1);
      cylinder(model,cream,0,.94,0,.87,.22,.87);
      ball(model,berry,0,1.34,0,.28);
    }
    items.push({s,x,boost,model});
  }

  const pickups=[];
  const art={};
  function addPickup(kind,s,x) {
    x=clamp(x,2-width(s),width(s)-2);
    if(!art[kind]) art[kind]=pickupArt(kind,env.keep);
    const sprite=new T.Sprite(art[kind]);
    sprite.scale.setScalar(kind==="coin"?1.22:1.85);
    const home=at(s,x);
    scene.add(sprite);
    pickups.push({kind,s,x,sprite,home});
  }
  // First three coins lead to the starting line. Leave space around obstacles.
  for (const s of [-13,-8,-3]) addPickup("coin",s,0);
  for(let i=0;i<items.length-1;i++) {
    const mid=(items[i].s+items[i+1].s)/2;
    if(i===0) addPickup("magnet",mid,level===1 ? 0 : level%2 ? -3.6 : 3.6);
    else if(i===9) addPickup("shield",mid,level%2 ? 3.6 : -3.6);
    else if(i%2===1 || i===2) {
      const lane=[-4,0,4][(i+level)%3];
      for(const d of [-4,0,4]) addPickup("coin",mid+d,lane);
    }
  }
  const bubble=ball(me.chassis,new T.MeshBasicMaterial({color:0x36eaff,transparent:true,opacity:.26,depthWrite:false}),0,1.18,0,1.94,1.98,2.18);
  const halo=donut(me.chassis,new T.MeshBasicMaterial({color:0xff75df}),0,.22,0,1.64,1.86,.16);
  halo.rotation.x=pi/2;
  let coins=0,shield=0,magnet=0,noticeTime=0;
  let elapsed=0,countdown=0,running=false,energy=1,turbo=0,bump=0,ended=false;
  const held = new Set();
  let ui;
  function advance(c,dt) {
    const previous=c.s;
    const before=height(previous);
    c.s+=c.speed*dt;
    const bound=width(c.s)-1.6;
    if(Math.abs(c.x)>bound){
      c.x=clamp(c.x,-bound,bound);
      c.speed=Math.min(c.speed,16);
    }
    if(!jumps.length) return;
    if(jumps.some(lip=>wrap(c.s-lip)<c.s-previous)) {
      c.vy=4.5+c.speed*.16;
      c.air=.02;
    }
    if(c.air>0) {
      c.vy-=25*dt;
      c.air=Math.max(0,c.air+before-height(c.s)+dt*c.vy);
    }
  }
  function present() {
    bubble.visible=shield>0;
    halo.visible=magnet>0;
    for (const c of cars) {
      align(c.car,c.s,c.x,0,true);
      c.chassis.position.y=c.air;
      c.chassis.rotation.x=c.air ? clamp(c.vy*.018,-.14,.17)-c.car.rotation.x : 0;
      c.jets.forEach(j=>j.visible=(c===me ? turbo : c.turbo)>0);
    }
    const portrait = camera.aspect<1;
    const back = portrait ? 10.8 : 8.4;
    const bend = Math.abs(Math.sin(track(me.s+6).yaw-track(me.s-6).yaw))/12;
    const ground=height(me.s);
    camera.position.copy(at(me.s-back,me.x*.78));
    camera.position.y = Math.max(camera.position.y,ground-1.7)+(portrait ? 6.2 : 4.55)+bend*25+me.air*.55;
    const aim = at(me.s+6,me.x*.7);
    aim.y = ground+(portrait ? 1.8 : 1.45)+(aim.y-ground)*.45+me.air*.57;
    camera.lookAt(aim);
    camera.updateMatrixWorld();
    for(const item of pickups) {
      const gap=item.s-me.s;
      const {sprite,home,kind}=item;
      sprite.visible=gap>=-3 && gap<85;
      if(!sprite.visible) continue;
      sprite.position.copy(home);
      sprite.position.y+=1.35+.2*Math.sin(4*elapsed+item.s);
      if(kind==="coin" && magnet>0 && gap<11) {
        const pull=1-clamp(gap/11,0,1);
        sprite.position.lerp(me.car.position,pull*pull);
      }
    }
  }

  function start({hud,listen,finish}) {
    const status=hud("status"), info=hud("info"), signal=hud("signal");
    const map=hud("course-map");
    const line=samples.map(p=>p.x+","+p.z).join(" ");
    map.innerHTML=`<svg viewBox="-98 -98 196 196" aria-hidden="true">
      <polyline points="${line}" fill="none" stroke="#54395d" stroke-width="15"/>
      <polyline points="${line}" fill="none" stroke="white" stroke-width="9"/>
      ${jumps.map(s=>`<circle cx="${at(s).x}" cy="${at(s).z}" r="7" fill="#ffc42f"/>`).join("")}
      ${cars.slice().reverse().map(c=>`<circle fill="${c===me?"#ff285b":"#452c69"}" stroke="white" stroke-width="2" r="${c===me?10:5}"/>`).join("")}
    </svg>`;
    const dots=Array.from(map.querySelectorAll("circle")).slice(-cars.length).reverse();
    const banner=hud("track-name",route.name);
    const launch=hud("start-race","スタート","button");
    const left=hud("pad left driving"), right=hud("pad right driving");
    const stash=hud("stash");
    const counter=hud("coins","","span",stash);
    const powers=hud("powers","","span",stash);
    const notice=hud("pickup-notice");
    const buttons = {};
    function begin(){
      if(running||countdown>0) return;
      launch.remove();
      banner.remove();
      countdown=2;
      left.hidden=right.hidden=false;
    }
    listen(launch,"click",begin);
    for (const [key,label,parent] of [["ArrowLeft","◀",left],["ArrowDown","ブレーキ",left],[" ","ターボ",right],["ArrowRight","▶",right]]) {
      const steer=key==="ArrowLeft" || key==="ArrowRight";
      const btn = buttons[key] = hud(steer?"steer":"pedal",label,"button",parent);
      btn.setAttribute("aria-label",steer ? key==="ArrowLeft"?"ひだり":"みぎ" : label);
      listen(btn,"pointerdown",e=>{
        btn.setPointerCapture(e.pointerId);
        if (key===" ") return boost();
        held.add(key);
      });
      listen(btn,"lostpointercapture",()=>held.delete(key));
      listen(btn,"pointerup",()=>held.delete(key));
      if(key===" ") listen(btn,"click",e=>{if(e.detail===0) boost();});
    }
    left.hidden=right.hidden=true;
    listen(window,"keydown",e=>{
      if (!(e.key in buttons)) return;
      e.preventDefault();
      if(!running && e.key===" ") begin();
      else if(e.key===" " && !e.repeat) boost();
      held.add(e.key);
    });
    listen(window,"keyup",e=>held.delete(e.key));
    listen(window,"blur",()=>held.clear());
    function boost(){
      if (running && energy>=1 && turbo<=0) {
        energy=0;
        turbo=2.1;
      }
    }
    ui={status,info,signal,buttons,finish,dots,counter,powers,notice};
  }

  function collectPickups(dt) {
    shield=Math.max(0,shield-dt);
    magnet=Math.max(0,magnet-dt);
    noticeTime=Math.max(0,noticeTime-dt);
    if(!noticeTime) ui.notice.textContent="";
    for(const item of pickups) {
      const gap=item.s-me.s;
      if(gap < -3) {
        item.s+=length;
        continue;
      }
      const pull=item.kind==="coin" && magnet>0;
      if(gap>(pull?2:1.6) || (!pull && Math.abs(item.x-me.x)>1.85)) continue;
      item.s+=length;
      if(item.kind==="coin") {
        coins++;
        if(coins%5===0) {
          turbo=Math.min(3,turbo+1.6);
          ui.notice.textContent="コイン ターボ！";
        } else {
          if(noticeTime>.45) continue;
          ui.notice.textContent="＋1";
        }
      } else if(item.kind==="shield") {
        shield=6;
        ui.notice.textContent="バリア！";
      } else {
        magnet=6;
        ui.notice.textContent="じしゃく！";
      }
      noticeTime=ui.notice.textContent==="＋1" ? .42 : 1.1;
    }
  }
  function update(dt) {
    if(ended) return;
    if(countdown>0) {
      countdown=Math.max(0,countdown-dt);
      if(!countdown) running=true;
    }
    const steering = Number(held.has("ArrowRight"))-Number(held.has("ArrowLeft"));
    if(running) {
      elapsed+=dt;
      energy=Math.min(1,energy+dt/7);
      turbo=Math.max(0,turbo-dt);
      bump=Math.max(0,bump-dt);
      const slope=height(me.s+1)-height(me.s);
      const maxSpeed=held.has("ArrowDown") ? 11 : turbo>0 ? 39 : 24-slope*12;
      me.speed += clamp(maxSpeed-me.speed,-24*dt,10*dt);
      const turn = Math.sin(track(me.s+6).yaw-track(me.s).yaw);
      const drift = clamp(turn*me.speed*.75,-8,8);
      me.x+=dt*(steering*12.6+drift)*(me.air>0 ? .52 : 1);
      me.body.rotation.z=-steering*.09;
      me.body.rotation.y=-steering*.16;
      advance(me,dt);
      collectPickups(dt);
      for(const rival of rivals) {
        // Brake for tight turns and save the next boost for a clear straight.
        const bend=Math.abs(track(rival.s+9).curvature);
        rival.boostIn-=dt;
        rival.turbo=Math.max(0,rival.turbo-dt);
        if(rival.boostIn<=0 && !bend && !track(rival.s+31).curvature) {
          rival.turbo=1.1+.12*level;
          rival.boostIn=15-level+rival.num*.4;
        }
        const pace=rival.pace+Math.sin(elapsed+rival.num)-bend*73+(rival.turbo>0?7:0);
        rival.speed+=clamp(pace-rival.speed,-13*dt,dt*(9.5+level*.3));
        const lane=(3.25+2.1*Math.sin(elapsed*.75+rival.num*2.4))*(width(rival.s)-1.8)/6.2;
        rival.x=(rival.num%2?1:-1)*T.MathUtils.lerp(5,lane,T.MathUtils.smoothstep(elapsed,1.5,4));
        advance(rival,dt);
        const gap=wrap(rival.s-me.s+length/2)-length/2;
        if (Math.abs(gap)<2.9 && Math.abs(me.x-rival.x)<2.22 && Math.abs(me.air-rival.air)<1.5) {
          const direction=me.x>rival.x ? 1 : -1;
          const limit=width(me.s)-1.6;
          me.x=clamp(rival.x+direction*2.35,-limit,limit);
          if(bump<=0 && gap>0 && turbo<=0 && shield<=0) me.speed*=.77;
          bump=.75;
        }
      }
      for (const item of items) {
        const gap=wrap(item.s-me.s+length/2)-length/2;
        if (Math.abs(gap)>8) item.model.visible=true;
        if(!item.model.visible || me.air>(item.boost ? .1 : 1.45) || Math.abs(gap)>2.1 || Math.abs(item.x-me.x)>2.05) continue;
        item.model.visible=false;
        if(item.boost) turbo=Math.max(turbo,1.55);
        else if(turbo<=0 && shield<=0) {me.speed*=.48;bump=.6;}
      }
    }
    const rank=1+rivals.filter(c=>c.s>me.s).length;
    const target=[3,3,2,2,1][level-1];
    ui.counter.textContent=`${coins%5} / 5`;
    ui.powers.textContent=[shield>0 ? "バリア "+Math.ceil(shield)+"s" : "",magnet>0 ? "じしゃく "+Math.ceil(magnet)+"s" : ""].filter(Boolean).join("　");
    ui.status.textContent = `${rank}い / ${cars.length}　${clamp(1+Math.floor(me.s/length),1,laps)}/${laps}しゅう`;
    ui.info.textContent = running ? Math.round(me.speed*3.6)+" km/h" : `Lv.${level}　${target}い いない`;
    ui.signal.textContent=countdown>0 ? Math.ceil(countdown) : running && elapsed<.65 ? "GO!" : "";
    for(const [key,btn] of Object.entries(ui.buttons)) btn.classList.toggle("held",held.has(key));
    ui.buttons[" "].disabled=energy<1||turbo>0;
    ui.buttons[" "].textContent=turbo>0?"BOOST!":energy<1?Math.floor(energy*100)+"%":"ターボ";
    present();
    cars.forEach((c,i) => {
      ui.dots[i].setAttribute("cx",c.car.position.x);
      ui.dots[i].setAttribute("cy",c.car.position.z);
    });
    if(me.s>=final) {
      ended=true;
      ui.finish(rank<=target,`${route.name}　${elapsed.toFixed(1)}びょう ・ コイン ${coins}まい`,{rank,total:cars.length,target});
    }
  }
  function resize(aspect) {
    camera.aspect=aspect;
    camera.fov=aspect<1 ? Math.min(91,64/aspect**.45) : 59;
    camera.updateProjectionMatrix();
    present();
  }
  return {...env,start,resize,update};
}
