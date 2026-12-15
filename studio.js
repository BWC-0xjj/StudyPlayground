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
  const colors=[0x0895bd,0xe85267,0xffa20f,0x23aa86,0x7854e6];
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
    for (const z of [-3.8,1.6]) {
      const plant=group(room,side*(z<0?7.15:5.35),0,z);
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
  for(let i=0;i<3;i++){
    box(room,oak,0,2.1+i*1.5,-5.65,3.98,.12,.76);
    for(let j=-2;j<=2;j++){
      const h=.42+.21*((i+j+2)%3);
      cylinder(room,[0xbb8262,0xe2b783,0xd5aa73][(i+j+2)%3],j*.73,2.18+i*1.5+h/2,-5.64,.21,h,.21);
      cylinder(room,dark,j*.73,2.22+i*1.5+h,-5.64,.23,.09,.23);
    }
  }
  box(room,0xb14d46,0,.013,1,8,.018,4.6);
  for(const d of [-1,1]) for(let i=0;i<3;i++) box(room,0xf3c284,0,.026,1+d*(2-i*.13),7.8,.004,.055);
  for(let i=-7;i<=7;i++) box(room,0xffbc76,i*.5,.029,1,.3,.005,.3).rotation.y=.785;
  function table(z,top,w) {
    box(room,wood,0,top-.14,z,w,.28,1.35);
    box(room,oak,0,top-.05,z,w+.08,.1,1.38);
    collider(0,top-.14,z,w,.28,1.35);
    for(const dx of [-1,1]) for(const dz of [-1,1]){
      const x=dx*(w/2-.28);
      box(room,dark,x,top/2-.1,z+dz*.46,.2,top-.2,.2);
      shadow(room,x,.04,z+dz*.46,.66,.36);
    }
    shadow(room,0,.038,z,w*.58,1.04);
  }
  table(0,1.25,7.2);
  table(-2.65,2.43,8.2);
  batch(room);

  const targets=[], fragments=[], shots=[];
  const count = level+2;
  const front = Math.ceil(count/2);
  const back = count-front;
  const glassShape = new T.LatheGeometry([[0,0],[.31,0],[.38,.08],[.45,.41],[.435,.6],[.22,.87],[.21,1.15],[.245,1.17],[.245,1.23],[.16,1.23],[.16,1.1]].map(([x,y])=>new T.Vector2(x,y)),24);
  for(let i=0;i<count;i++){
    const near = i<front;
    const row = near ? front : back;
    const x = ((near?i:i-front)-(row-1)/2)*(near?5.3:6.1)/row;
    const y = near ? 1.25 : 2.43;
    const z = near ? 0 : -2.65;
    const model=group(scene,x,y,z);
    const color=colors[(i+level-1)%colors.length];
    const glass=new T.MeshPhysicalMaterial({color,roughness:.12,metalness:.17,clearcoat:1,transparent:true,opacity:.88});
    shadow(model,0,.018,0,.56,.39);
    mesh(model,glassShape,glass,0,0,0);
    cylinder(model,color,0,.065,0,.33,.1,.33);
    cylinder(model,color,0,1.2,0,.26,.07,.26);
    cylinder(model,0x663838,0,1.29,0,.16,.13,.16);
    ball(model,bright,-.245,.53,.341,.045,.208,.034);
    ball(model,bright,-.15,.78,.243,.035,.055,.025);
    donut(model,0xffdd75,0,.45,.449,.139,.139,.065);
    const body=collider(x,y+.46,z,.79,.91,.79);
    const neck=collider(x,y+1.11,z,.44,.45,.44);
    const item={body,neck,x,y,z,model,color,i};
    collision.set(body,item);
    collision.set(neck,item);
    targets.push(item);
  }
  const shardGeo=new T.TetrahedronGeometry(1);
  const shardPool=[];
  function shatter(item,velocity) {
    if(!item.model.visible) return;
    item.model.visible=false;
    for(const body of [item.body,item.neck]) body.collisionResponse=false;
    for(let i=0;i<25;i++){
      const shard=shardPool.pop() || mesh(scene,shardGeo,item.color,0,0,0);
      shard.visible=true;
      shard.material=item.model.children[2].material;
      shard.position.copy(item.model.position);
      shard.position.y+=Math.random()*1.2;
      shard.scale.set(.13,.07+Math.random()*.18,.055);
      fragments.push({shard,age:0,v:new T.Vector3(Math.random()*6-3,1+Math.random()*4,velocity.z*.08+Math.random()*3-1.5)});
    }
  }
  const types=[
    ["ゴム",0xed5541,17,.9,.26],
    ["ねんど",0xf9ad45,14,.12,.4],
    ["メタル",0x8297af,23,.36,.23]
  ];
  scene.add(camera);
  const held=types.map(([,color])=>ball(camera,color,0,0,-1,.07));
  held.forEach(m=>m.visible=false);
  held[2].material.metalness=.42;
  held[2].material.roughness=.22;
  const trajectory=Array.from({length:16},()=>ball(scene,bright,0,0,0,.043));
  trajectory.forEach(dot=>dot.visible=false);
  let balls=count+3,remaining=count,slow=false,angle=0,type=0,drag=null,elapsed=0,ending=0;
  let ui;
  const ray = new T.Raycaster();
  const impact = new T.Vector3();
  function resize(aspect) {
    camera.aspect=aspect;
    camera.fov=aspect<1 ? Math.min(92,51/aspect**.7) : 48;
    camera.position.set(angle,2.92,Math.max(8.1,4.5/(aspect*Math.tan(camera.fov*pi/360))));
    camera.lookAt(0,2.4,-1);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const half=Math.tan(camera.fov*pi/360);
    held.forEach(m=>{
      m.position.set(half*aspect*.54,-half*.54,-1);
      m.scale.setScalar(.135*half*Math.min(aspect,1));
    });
  }
  function aim(e) {
    const rect=ui.canvas.getBoundingClientRect();
    drag.x=clamp(e.clientX-rect.left,0,rect.width);
    drag.y=clamp(e.clientY-rect.top,0,rect.height);
    ui.cursor.style.left=drag.x+"px";
    ui.cursor.style.top=drag.y+"px";
    ray.setFromCamera({x:drag.x*2/rect.width-1,y:1-drag.y*2/rect.height},camera);
  }
  function path() {
    const charge=clamp(drag.age/.8,0,1);
    const speed=types[type][2]*(.8+.5*charge);
    const origin=camera.position.clone();
    origin.y-=.47;
    // Compensate for gravity at the closest row under the reticle.
    const row = ray.ray.at(-camera.position.z/ray.ray.direction.z,impact).y>2.36 ? -2.65 : 0;
    ray.ray.at((row-camera.position.z)/ray.ray.direction.z,impact);
    const v=impact.clone().sub(origin);
    const flight=v.length()/speed;
    v.divideScalar(flight);
    v.y+=4.9*flight;
    for(let i=0;i<trajectory.length;i++) {
      const t=flight*(i+2)/18;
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
    const {origin,v} = path();
    cancel();
    const [,color,,bounce,r]=types[type];
    const body = new C.Body({mass:1,shape:new C.Sphere(r),material:new C.Material({restitution:bounce})});
    body.position.copy(origin);
    body.velocity.copy(v);
    body.addEventListener("collide",e=>{
      const hit=collision.get(e.body);
      if(hit && hit.model.visible && body.velocity.length()>1.8){
        shatter(hit,body.velocity);
        remaining--;
      }
    });
    world.addBody(body);
    const model=ball(scene,color,origin.x,origin.y,origin.z,r);
    shots.push({body,model,age:0});
    balls--;
    if(!balls) ending=1.9;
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
    const tools=hud("pad left"), control=hud("pad right");
    const choices=types.map(([name],i)=>{
      const btn=hud(i===0?"selected":"",name,"button",tools);
      listen(btn,"click",()=>{
        type=i;
        choices.forEach((btn,j)=>btn.classList.toggle("selected",j===i));
      });
      return btn;
    });
    const time=hud("","スロー","button",control);
    listen(time,"click",()=>{
      slow=!slow;
      time.classList.toggle("selected",slow);
    });
    const view=hud("","カメラ","button",control);
    listen(view,"click",()=>{
      angle=angle===0?2.6:angle>0?-2.6:0;
      resize(camera.aspect);
    });
    listen(canvas,"pointerdown",e=>{
      if(drag || !balls || !remaining || e.button!==0) return;
      canvas.setPointerCapture(e.pointerId);
      drag={age:0,id:e.pointerId};
      cursor.hidden=false;
      aim(e);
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
    held.forEach((model,i)=>model.visible=i===type && !drag && balls>0 && remaining>0);
    const delta=dt*(slow ? .38 : 1);
    elapsed+=delta;
    for (const item of targets) {
      if(!item.model.visible) {
        if(collision.has(item.body)) {
          for(const body of [item.body,item.neck]) {
            collision.delete(body);
            world.removeBody(body);
          }
        }
        continue;
      }
      if(level>=3 && item.i%2===0) {
        const x=item.x+.46*Math.sin(elapsed*(level-1)*.95+item.i);
        item.model.position.x=x;
        for(const body of [item.body,item.neck]) {
          body.position.x=x;
          body.aabbNeedsUpdate=true;
        }
      }
    }
    world.step(1/120,delta,9);
    for(let i=shots.length-1;i>=0;i--){
      const shot=shots[i];
      shot.age+=delta;
      shot.model.position.copy(shot.body.position);
      if(shot.age>2.5) {
        world.removeBody(shot.body);
        scene.remove(shot.model);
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
    ui.status.textContent=`Lv.${level}　ビン ${count-remaining} / ${count}`;
    ui.info.textContent=`ボール あと ${balls}こ`;
    if(!remaining && (!ending || ending>.8)) ending=.8;
    if(ending>0 && (ending-=delta)<=0) ui.finish(!remaining,remaining ? `あと ${remaining}ほん！` : `${count}ほん ヒット！`);
  }
  return {...env,start,resize,update};
}
