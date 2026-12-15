import {T,pi,clamp,environment} from "./scene.js";
import * as C from "./assets/dist/cannon-es.js";

export function studio(level,preview) {
  const env = environment(0xffe5ca);
  const {scene,camera,group,mesh,box,ball,cylinder,donut,shadow,batch,keep,sun} = env;
  sun.position.set(-9,11,4);
  sun.intensity=1.73;
  const world = new C.World({gravity:new C.Vec3(0,-9.8,0)});
  world.defaultContactMaterial.restitution=.44;
  const room=group();
  const wood=0xad6845, dark=0x643c37, oak=0xe2a567, tile=0x5b978e, wall=0xffe4c4;
  const cream=0xfff1ce;
  const bright = new T.MeshBasicMaterial({color:0xfff8df});
  const sky = new T.MeshBasicMaterial({color:0xbceeff});
  const collision = new Map();
  function collider(x,y,z,w,h,d) {
    const body=new C.Body({mass:0,position:new C.Vec3(x,y,z),shape:new C.Box(new C.Vec3(w/2,h/2,d/2))});
    world.addBody(body);
    return body;
  }
  collider(0,-.1,0,22,.2,26);
  collider(0,4,-6.15,22,8,.3);
  for(let i=0;i<34;i++) {
    const x=(i-17)*.62;
    box(room,[0xcc895d,0xcf9161,0xd39769,0xd99d70][i%4],x,-.06,4,.614,.11,23);
    for(let j=0;j<4;j++) box(room,wood,x,.001,-5+(i%3)*1.22+j*5,.61,.005,.012);
  }
  box(room,wall,0,4,-6.4,22,8,.5);
  box(room,wall,0,8,2,22,.4,18);
  box(room,tile,0,.8,-6,21,1.6,.3);
  box(room,oak,0,1.59,-5.8,21,.1,.25);
  for(let i=-4;i<=4;i++) box(room,wood,2.4*i,7.7,0,.27,.37,16);
  for(const side of [-1,1]) {
    const x=side*4.75;
    box(room,wall,side*10,4,1,.3,8,23);
    collider(side*10,4,0,.3,8,22);
    box(room,sky,x,4.2,-6,4.9,4.7,.1);
    for(let i=-3;i<=3;i++) {
      ball(room,i%2?0x8abf72:0xb1d475,x+i*.62,2.5+.55*Math.sin(i*4),-5.9,.72,.95,.15);
    }
    for(let i=-2;i<=2;i++) box(room,bright,x+i*1.2,4.2,-5.7,.105,4.9,.2);
    for(let i=-1;i<=1;i++) box(room,bright,x,4.2+i*2.32,-5.7,5,.13,.2);
    box(room,wood,x,1.8,-5.5,5.3,.2,.68);
    box(room,oak,x,1.95,-5.45,5.45,.14,.82);
    // Skylight reflections on the workshop floor.
    const patch = new T.MeshBasicMaterial({color:0xffeda1,opacity:.21,transparent:true,depthWrite:false});
    for(let i=0;i<4;i++) for(let j=0;j<2;j++) {
      box(room,patch,x-2+i*1.16+j*.44,.012,-1+j*2.3,1.1,.004,2.2).rotation.y=.18;
    }
    for (const z of [1.6]) {
      const plant=group(room,side*7.9,0,z);
      cylinder(plant,0xf49a6c,0,.64,0,.65,1.25,.65);
      cylinder(plant,0xfed29b,0,1.18,0,.71,.18,.71);
      shadow(plant,0,.032,0,1,.7);
      for(let i=0;i<13;i++){
        const branch = group(plant,0,1.2,0);
        branch.rotation.y=i*2.4;
        branch.rotation.z=.12+i*.075;
        ball(branch,[0x388163,0x53945d,0x86b653][i%3],0,1.08,0,.29,1.43-i*.049,.105);
      }
    }
  }
  for(let i=-1;i<2;i++){
    const lamp=group(room,i*3.5,5.95-.48*Math.abs(i),-2);
    cylinder(lamp,dark,0,1.3,0,.028,2.6,.028);
    cylinder(lamp,wood,0,0,0,.64,.53,.64);
    cylinder(lamp,bright,0,-.18,0,.65,.11,.65);
    for(let j=0;j<18;j++) cylinder(lamp,oak,.65*Math.cos(j*pi/9),0,.65*Math.sin(j*pi/9),.033,.54,.033);
  }
  box(room,0xb14d46,0,.013,1,8,.018,4.6);
  for(const d of [-1,1]) for(let i=0;i<3;i++) box(room,0xf3c284,0,.026,1+d*(2-i*.13),7.8,.004,.055);
  for(let i=-7;i<=7;i++) box(room,0xffbc76,i*.5,.029,1,.3,.005,.3).rotation.y=.785;
  // Open plan living room. All loose props share the same picking and impact logic.
  const props=[], shots=[], fragments=[];
  const glassShape = new T.LatheGeometry([[0,0],[.31,0],[.38,.08],[.45,.41],[.435,.6],[.22,.87],[.21,1.15],[.245,1.17],[.245,1.23],[.16,1.23],[.16,1.1]].map(([x,y])=>new T.Vector2(x,y)),24);
  function furnishing(col,x,y,z,w,h,d) {
    box(room,col,x,y,z,w,h,d);
    collider(x,y,z,w,h,d);
  }
  // Cushioned sofa against the left window.
  furnishing(0x316875,-5.1,.61,-2.05,5.7,1.08,2.28);
  furnishing(0x3d8991,-5.1,1.62,-3,5.72,1.85,.5);
  for(let i=-1;i<=1;i++) {
    box(room,0x61b4ae,-5.1+1.65*i,1.22,-1.86,1.6,.38,1.58);
    box(room,0x55a7a6,-5.1+1.65*i,1.91,-2.64,1.6,1.23,.48).rotation.x=-.12;
  }
  for(const x of [-7.8,-2.4]) furnishing(0x4f999d,x,1.36,-2,.48,1.22,2.1);
  // Kitchen with paneled cupboards, a breakfast bar and stools.
  furnishing(tile,5.6,1.09,-4.8,6.85,2.18,1.66);
  furnishing(cream,5.6,2.25,-4.8,7.1,.16,1.89);
  for(let i=0;i<5;i++) {
    box(room,0x83b4a1,2.94+i*1.32,1.18,-3.935,1.25,1.8,.1);
    box(room,oak,2.94+i*1.32,1.87,-3.85,.42,.08,.11);
  }
  for(const x of [3.6,6.9]) {
    cylinder(room,wood,x,1.14,-2.65,.56,.18,.56);
    for(let j=0;j<3;j++) cylinder(room,dark,x+Math.sin(j*2.094)*.39,.54,-2.65+.39*Math.cos(j*2.094),.065,1.08,.065);
  }
  function table(x,z,top,w,d) {
    furnishing(wood,x,top-.12,z,w,.24,d);
    box(room,oak,x,top-.05,z,w+.05,.1,d+.04);
    for(const dx of [-1,1]) for(const dz of [-1,1]){
      furnishing(dark,x+dx*(w/2-.22),top/2-.1,z+dz*(d/2-.21),.18,top-.2,.18);
    }
    shadow(room,x,.038,z,w*.58,d*.79);
  }
  table(-.42,1.4,1.12,4.1,1.84);
  table(4.1,.35,1.56,2.2,1.65);
  for(let i=0;i<2;i++) {
    const y=2.56+i*1.86;
    furnishing(oak,0,y,-5.52,4.05,.14,1.08);
    for(const side of [-1,1]) box(room,wood,side*1.52,y-.23,-5.75,.16,.37,.5);
  }
  for(let i=0;i<2;i++) {
    const x=i?7.82:-7.82;
    box(room,dark,x,4.22,-5.68,1.55,2.62,.15);
    box(room,cream,x,4.22,-5.57,1.34,2.42,.12);
    ball(room,i?0x659482:0xe99567,x,4.45,-5.46,.58,.86,.04);
  }
  batch(room);

  function object(kind,color) {
    const g=group();
    if(kind==="ほん") {
      for(let i=0;i<3;i++) box(g,[0xffbc52,0xf5ebcc,0x348693][i],0,(i-1)*.115,0,.89,.11,.66).rotation.y=.14*i;
    } else if(kind==="ボール") {
      ball(g,color,0,0,0,.36);
      cylinder(g,cream,0,0,0,.362,.105,.362);
    } else if(kind==="りんご") {
      ball(g,color,0,0,0,.39,.34,.38);
      cylinder(g,dark,0,.33,0,.035,.25,.035);
      ball(g,0x69bc38,.13,.42,0,.19,.075,.08).rotation.z=.44;
    } else if(kind==="マグ") {
      cylinder(g,color,0,0,0,.33,.71,.33);
      cylinder(g,cream,0,.35,0,.337,.05,.337);
      cylinder(g,dark,0,.38,0,.29,.012,.29);
      donut(g,color,.34,0,0,.19,.215,.17);
    } else if(kind==="クッション") {
      ball(g,color,0,0,0,.64,.57,.31);
      ball(g,cream,0,0,.305,.075,.075,.035);
      g.rotation.z=.35;
    } else if(kind==="うえき") {
      cylinder(g,color,0,-.24,0,.37,.56,.37);
      cylinder(g,cream,0,.03,0,.4,.08,.4);
      for(let j=0;j<7;j++) {
        const leaf=group(g,0,.04,0);
        leaf.rotation.y=j*2.4;
        leaf.rotation.z=.15+j*.16;
        ball(leaf,j%2?0x28795a:0x71af49,0,.38,0,.13,.48,.12);
      }
    } else if(kind==="かん") {
      cylinder(g,color,0,0,0,.285,.91,.285);
      cylinder(g,cream,0,0,0,.29,.23,.29);
      for(const d of [-1,1]) cylinder(g,0xbbd1d6,0,d*.45,0,.296,.045,.296);
    } else if(kind==="とけい") {
      cylinder(g,color,0,0,0,.56,.24,.56).rotation.x=pi/2;
      cylinder(g,cream,0,0,.13,.48,.035,.48).rotation.x=pi/2;
      box(g,dark,0,.17,.17,.05,.34,.04);
      box(g,dark,.12,0,.17,.25,.05,.04);
    } else {
      const glass=new T.MeshPhysicalMaterial({color,roughness:.12,clearcoat:1,transparent:true,opacity:.87});
      mesh(g,glassShape,glass,0,-.64,0);
      cylinder(g,color,0,.56,0,.26,.07,.26);
      ball(g,bright,-.245,-.11,.341,.045,.208,.034);
      ball(g,bright,-.15,.14,.243,.035,.055,.025);
    }
    return g;
  }
  const spots=[
    ["かびん",.47,1.78,1.31,.4,.64,0x008eb0],
    ["クッション",-5.52,1.98,-1.84,.58,.56,0xf3b43f],
    ["マグ",4.12,1.93,.25,.34,.36,0xe43c4a],
    ["とけい",.94,5.06,-5.36,.54,.56,0x21678c],
    ["うえき",6.04,2.87,-4.56,.4,.53,0xff8360],
    ["かん",-1.31,3.1,-5.42,.29,.46,0x9852c9],
    ["ボール",-3.35,.39,.88,.37,.37,0xe34150],
    ["りんご",2.97,2.69,-4.47,.38,.35,0xc82733],
    ["マグ",-1.26,4.87,-5.31,.33,.36,0x299b67],
    ["クッション",-3.33,1.98,-1.86,.59,.56,0xf68d89],
    ["かびん",-4.67,2.66,-5.36,.4,.64,0x844cc4],
    ["かん",.96,3.1,-5.33,.29,.46,0xda4432],
    ["りんご",2.32,.39,1.72,.38,.35,0x99ca24],
    ["ほん",-1.42,1.30,1.62,.43,.175,0x348693]
  ];
  const types=[
    {name:"ゴム",color:0xed5541,speed:22,bounce:.9,r:.23},
    {name:"ねんど",color:0xf9ad45,speed:17,bounce:.08,r:.31},
    {name:"メタル",color:0x8297af,speed:27,bounce:.32,r:.19}
  ];
  function populate() {
    // Rotate the shelf, counter and table assignments without floating above the surface.
    const layout=spots.slice();
    for(const locations of [[0,2,4,5,7,8,11,13],[6,12],[1,9]]) {
      locations.forEach((slot,i)=>{
        layout[slot]=spots[locations[(i+level-1)%locations.length]];
      });
    }
    for(const [i,[kind,, , ,r,h,color]] of layout.entries()) {
      const [,x,center,z,,oldHeight]=spots[i];
      const y=center-oldHeight+h;
      const model=object(kind,color);
      model.position.set(x,y,z);
      const body=collider(x,y,z,r*2,h*2,r*1.75);
      const it={model,body,kind,x,y,z,r,h,color,broken:false};
      props.push(it);
      collision.set(body,it);
    }
  }
  populate();
  const shardGeo=new T.TetrahedronGeometry(1);
  const shardPool=[];
  function hit(item,velocity) {
    if(item.broken || item===picked) return;
    item.broken=true;
    score++;
    const fragile=["かびん","マグ"].includes(item.kind);
    if(!fragile) {
      const body=item.body;
      body.type=C.Body.DYNAMIC;
      body.mass=.65;
      body.updateMassProperties();
      body.wakeUp();
      body.velocity.set(velocity.x*.34,3,velocity.z*.3);
      body.angularVelocity.set(5,2,-3);
      return;
    }
    item.model.visible=false;
    item.body.collisionResponse=false;
    for(let i=0;i<24;i++){
      const shard=shardPool.pop() || mesh(scene,shardGeo,item.color,0,0,0);
      shard.visible=true;
      shard.material=item.model.children[item.kind==="マグ"?0:1].material;
      shard.position.copy(item.model.position);
      shard.position.y+=(Math.random()-.5)*.8;
      shard.scale.set(.13,.07+Math.random()*.18,.055);
      fragments.push({shard,age:0,v:new T.Vector3(Math.random()*6-3,1+Math.random()*4,velocity.z*.08+Math.random()*3-1.5)});
    }
  }
  scene.add(camera);
  const held=types.map(({color})=>ball(camera,color,0,0,-1,.07));
  held.forEach(m=>m.visible=false);
  held[2].material.metalness=.42;
  held[2].material.roughness=.22;
  const trajectory=Array.from({length:14},()=>ball(scene,bright,0,0,0,.03));
  trajectory.forEach(dot=>dot.visible=false);
  const goal=level+3;
  let balls=goal+[5,5,4,4,3][level-1],score=0,slow=false,angle=0,type=0,drag=null,ending=0;
  let ui,picking=false,picked=null;
  const ray = new T.Raycaster();
  const heldPosition=new T.Vector3();
  function resize(aspect) {
    camera.aspect=aspect;
    camera.fov=aspect<1 ? Math.min(88,54/aspect**.72) : 52;
    const half=Math.tan(camera.fov*pi/360);
    const depth=Math.max(8.8,6.7/(aspect*half));
    camera.position.set(angle*3.8,3.35,depth);
    camera.lookAt(angle*2,2.7,-1);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    heldPosition.set(half*aspect*.54,-half*.52,-1);
    for(const m of held) {
      m.position.copy(heldPosition);
      m.scale.setScalar(.135*half*Math.min(aspect,1));
    }
    if(picked) positionInHand();
  }
  function positionInHand() {
    picked.model.position.copy(heldPosition);
    picked.model.scale.setScalar(held[0].scale.x/Math.max(picked.r,picked.h));
    picked.model.rotation.set(0,0,0);
  }
  function putBack() {
    if(!picked) return;
    picked.model.visible=true;
    scene.add(picked.model);
    picked.model.scale.setScalar(1);
    picked.model.position.set(picked.x,picked.y,picked.z);
    world.addBody(picked.body);
    picked=null;
  }
  function take() {
    // Only loose objects can be picked up; a tap on the wall leaves selection active.
    const options=props.filter(p=>!p.broken);
    const hit=ray.intersectObjects(options.map(p=>p.model),true)[0];
    if(hit) {
      let obj=hit.object;
      while(obj.parent!==scene) obj=obj.parent;
      picked=options.find(p=>p.model===obj);
    } else {
      let radius=22;
      const tap=ray.ray.at(1,new T.Vector3()).project(camera);
      for(const p of options) {
        const pos=p.model.position.clone().project(camera);
        const distance=Math.hypot((pos.x-tap.x)*ui.canvas.clientWidth,(pos.y-tap.y)*ui.canvas.clientHeight)/2;
        if(distance<radius) {picked=p;radius=distance;}
      }
      if(!picked) return;
    }
    world.removeBody(picked.body);
    camera.add(picked.model);
    positionInHand();
    picking=false;
  }
  function aim(e) {
    const rect=ui.canvas.getBoundingClientRect();
    const x=clamp(e.clientX-rect.left,0,rect.width);
    const y=clamp(e.clientY-rect.top,0,rect.height);
    ui.cursor.style.left=x+"px";
    ui.cursor.style.top=y+"px";
    ray.setFromCamera({x:x*2/rect.width-1,y:1-y*2/rect.height},camera);
  }
  function path() {
    const charge=clamp(drag.age/.88,0,1);
    const speed=(picked ? 21-picked.r*7 : types[type].speed)*(.47+.68*charge);
    const origin=camera.position.clone();
    origin.y-=.26;
    // Fixed launch angle: the player supplies direction and power, not the target depth.
    const v=ray.ray.direction.clone().multiplyScalar(speed);
    v.y+=2.4;
    for(let i=0;i<trajectory.length;i++) {
      const t=(i+1)*.048;
      trajectory[i].visible=true;
      trajectory[i].position.copy(origin).addScaledVector(v,t);
      trajectory[i].position.y-=4.9*t*t;
    }
    ui.bar.style.transform="scaleX("+charge+")";
    return {origin,v};
  }
  function release(e) {
    if(!drag || drag.id!==e.pointerId) return;
    aim(e);
    const {origin,v}=path();
    cancel();
    const {color,bounce,r}=types[type];
    const prop=picked;
    const model=picked ? picked.model : ball(scene,color,0,0,0,r);
    const body=new C.Body({mass:1,shape:new C.Sphere(picked ? picked.r*.9 : r),
      material:new C.Material({restitution:picked ? .29 : bounce})});
    if(picked) {
      scene.add(model);
      model.scale.setScalar(1);
      picked.broken=true;
      body.angularVelocity.set(4,1,3);
      picked=null;
    }
    model.position.copy(origin);
    body.position.copy(origin);
    body.velocity.copy(v);
    body.addEventListener("collide",e=>{
      const item=collision.get(e.body);
      if(item && body.velocity.length()>2.8) hit(item,body.velocity);
    });
    world.addBody(body);
    shots.push({body,model,age:0,prop});
    balls--;
    if(!balls) ending=2.5;
  }
  function cancel() {
    drag=null;
    ui.cursor.hidden=true;
    trajectory.forEach(dot=>dot.visible=false);
  }
  function start({hud,listen,canvas,finish}) {
    const cursor=hud("aim");
    cursor.hidden=true;
    ui={canvas,cursor,bar:hud("","","b",cursor),status:hud("status"),info:hud("info"),finish};
    const tools=hud("pad left toys"), control=hud("pad right toys");
    const choices=types.map(({name},i)=>{
      const btn=hud("",name,"button",tools);
      listen(btn,"click",()=>{
        cancel();
        putBack();
        picking=false;
        type=i;
      });
      return btn;
    });
    const pick=hud("","ひろう","button",tools);
    listen(pick,"click",()=>{
      cancel();
      if(picked) putBack();
      else picking=!picking;
    });
    ui.choices=choices;
    ui.pick=pick;
    const time=hud("","スロー","button",control);
    listen(time,"click",()=>{
      slow=!slow;
      time.classList.toggle("selected",slow);
    });
    const view=hud("","カメラ","button",control);
    listen(view,"click",()=>{
      cancel();
      angle=angle===0?1:angle>0?-1:0;
      resize(camera.aspect);
    });
    listen(canvas,"pointerdown",e=>{
      if(drag || !balls || score>=goal || e.button!==0) return;
      aim(e);
      if(picking) return take();
      canvas.setPointerCapture(e.pointerId);
      drag={age:0,id:e.pointerId};
      cursor.hidden=false;
    });
    listen(canvas,"pointermove",e=>{if(drag?.id===e.pointerId) aim(e);});
    listen(canvas,"pointerup",release);
    listen(canvas,"lostpointercapture",e=>{if(drag?.id===e.pointerId) cancel();});
    listen(window,"blur",cancel);
    world.defaultMaterial.restitution=1;
    for(const body of world.bodies) body.material=world.defaultMaterial;
  }
  function update(dt) {
    if(drag) {drag.age+=dt;path();}
    held.forEach((m,i)=>m.visible=i===type && !picked && !picking && !drag && balls>0 && score<goal);
    ui.choices.forEach((b,i)=>b.classList.toggle("selected",i===type && !picked && !picking));
    ui.pick.classList.toggle("selected",picking || !!picked);
    ui.pick.textContent=picked?"もどす":picking?"えらぶ":"ひろう";
    if(picked) picked.model.visible=!drag;
    const delta=dt*(slow ? .38 : 1);
    world.step(1/120,delta,9);
    for(const p of props) {
      if(!p.broken) continue;
      if(p.body.type===C.Body.DYNAMIC) {
        p.model.position.copy(p.body.position);
        p.model.quaternion.copy(p.body.quaternion);
      } else if(p.body.world) world.removeBody(p.body);
    }
    for(let i=shots.length-1;i>=0;i--){
      const shot=shots[i];
      shot.age+=delta;
      shot.model.position.copy(shot.body.position);
      shot.model.quaternion.copy(shot.body.quaternion);
      if(shot.age>2.5) {
        world.removeBody(shot.body);
        if(shot.prop) {
          // Return borrowed props so repeated throws can't exhaust the targets.
          const p=shot.prop;
          p.broken=false;
          p.model.position.set(p.x,p.y,p.z);
          p.model.rotation.set(0,0,0);
          world.addBody(p.body);
        } else scene.remove(shot.model);
        shots.splice(i,1);
      }
    }
    for(let i=fragments.length-1;i>=0;i--){
      const f=fragments[i];
      f.age+=delta;
      f.v.y-=9.8*delta;
      f.shard.position.addScaledVector(f.v,delta);
      f.shard.rotation.x+=delta*8;
      f.shard.rotation.z+=delta*5;
      if(f.shard.position.y<.08) {f.v.y=Math.abs(f.v.y)*.42;f.shard.position.y=.08;}
      if(f.age>1.6) {
        f.shard.visible=false;
        shardPool.push(f.shard);
        fragments.splice(i,1);
      }
    }
    ui.status.textContent=`Lv.${level}　ヒット ${score} / ${goal}`;
    ui.info.textContent=picking?"どれにする？":`${picked ? picked.kind : "あと"} ${balls}かい`;
    if(score>=goal && (!ending || ending>.85)) ending=.85;
    if(ending>0 && (ending-=delta)<=0) ui.finish(score>=goal,`${score}こ ヒット！`);
  }
  return {...env,start,resize,update};
}
