import {T,pi,clamp,environment} from "./scene.js";

export function skyPatrol(level,preview) {
  const env=environment([0x68cdfc,0xf9a176,0x65d8c8,0xaa91ea,0x557bd3][level-1]);
  const {scene,camera,group,box,ball,cylinder,donut,mesh,batch}=env;
  const red=0xff394c, gold=0xffbe16, snow=0xfffcdf, blue=0x2376c7, ink=0x202145;
  scene.fog=new T.Fog(0xfff8ee,35,148);
  const ocean=group();
  box(ocean,0x178dcc,0,-14,-56,450,.5,340);
  const islands=[];
  for(let i=0;i<14;i++) {
    const g=group(scene,(i%2?1:-1)*(14+(i*7)%32),-14,-i*10);
    ball(g,0xffde84,0,0,0,8,1.3,6);
    ball(g,0x36b77b,0,.8,0,7,1.35,5);
    for(let j=0;j<4;j++) {
      const x=j*2-3;
      cylinder(g,0xa65a39,x,2.6,0,.22,3,.22);
      ball(g,0x1b9968,x,4+j%2,0,1.5,1.7,1.5);
    }
    for(let j=0;j<8;j++) box(g,0x8eecf3,j*3-9,.29,6+j%3,1.6,.05,.22);
    batch(g);
    islands.push(g);
  }
  const clouds=[];
  for(let i=0;i<23;i++){
    const cloud=group(scene,(i%2?1:-1)*(19+(i*13)%36),6+(i*5)%13,-6*i);
    for(let k=-2;k<=2;k++) ball(cloud,snow,2.6*k,-.98*Math.abs(k),0,3.3,2.5,3);
    batch(cloud);
    clouds.push(cloud);
  }
  const plane=group();
  const exhaust=new T.MeshBasicMaterial({color:0x47ffff});
  ball(plane,snow,0,0,0,.55,.52,1.66);
  ball(plane,blue,0,.38,-.33,.41,.47,.82);
  ball(plane,0x92ebff,-.16,.63,-.34,.18,.21,.55);
  ball(plane,red,0,.02,-1.36,.46,.43,.56);
  box(plane,red,0,.45,1.1,.15,.92,.67).rotation.x=.32;
  ball(plane,gold,0,.88,1.23,.11,.11,.38);
  const trails=[];
  for(const side of [-1,1]){
    const wing=group(plane,side*1.14,-.04,0);
    wing.rotation.y=-side*.26;
    ball(wing,red,0,0,0,1.53,.13,.71);
    box(wing,snow,side*.63,0,0,.21,.22,.94);
    ball(wing,gold,side*1.29,0,0,.28,.133,.36);
    ball(plane,red,side*.56,.08,1.26,.65,.1,.31);
    const engine=group(plane,side*.88,-.02,.03);
    cylinder(engine,blue,0,0,0,.29,1.26,.29).rotation.x=pi/2;
    donut(engine,gold,0,0,.64,.25);
    trails.push(ball(engine,exhaust,0,0,.77,.155,.155,.46));
  }
  const faces=[0xb44fde,0xfc6263,0x60c448,0x5e70ee];
  function monster(boss,index) {
    const model=group();
    const col=boss?0x8741cb:faces[index%faces.length];
    ball(model,col,0,0,0,1.12,.98,.93);
    for(const side of [-1,1]){
      ball(model,col,side*.9,.74,0,.27,.58,.33).rotation.z=-side*.54;
      ball(model,gold,side*1.13,1.11,0,.17);
      ball(model,snow,side*.394,.16,.82,.319,.337,.173);
      ball(model,ink,side*.33,.14,.958,.167,.218,.082);
      ball(model,snow,side*.29,.23,1.03,.059);
      ball(model,0xff9388,side*.71,-.14,.72,.17,.081,.07);
      ball(model,col,side*.54,-.73,.23,.38,.37,.39);
      ball(model,col,side*1.18,-.19,0,.32,.47,.36).rotation.z=side*.74;
    }
    ball(model,ink,0,-.31,.87,.27,.156,.087);
    ball(model,0xff707b,0,-.38,.935,.15,.072,.046);
    if(boss) {
      cylinder(model,gold,0,1.02,0,.65,.24,.65);
      for(let i=-1;i<=1;i++) mesh(model,new T.ConeGeometry(.27,.65,6),gold,i*.41,1.42,0);
      ball(model,red,0,1.18,.65,.15);
    }
    batch(model);
    model.visible=false;
    return {model,boss};
  }
  const enemies=Array.from({length:6},(_,i)=>monster(i===5,i));
  const bolts=[], sparks=[];
  const shotMaterial=new T.MeshBasicMaterial({color:0xffff81});
  const danger=new T.MeshBasicMaterial({color:0xff305f});
  const chip=new T.OctahedronGeometry(.17);
  for(let i=0;i<32;i++) {
    const g=group();
    const hostile=i>=16;
    ball(g,hostile?danger:shotMaterial,0,0,0,.2,.2,hostile?.24:.68);
    if(hostile) donut(g,snow,0,0,0,.235);
    g.visible=false;
    bolts.push({model:g,hostile});
  }
  for(let i=0;i<60;i++) {
    const bit=mesh(scene,chip,i%2?gold:snow,0,0,0);
    bit.visible=false;
    sparks.push({bit,v:new T.Vector3()});
  }
  let fxIndex=0;
  function burst(point,n) {
    for(let i=0;i<n;i++){
      const spark=sparks[fxIndex++%sparks.length];
      spark.bit.visible=true;
      spark.bit.position.copy(point);
      spark.v.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(13);
      spark.life=.43;
    }
  }

  // Positions on a common flight screen, with perspective depth for the incoming waves.
  let halfX,halfY;
  function place(obj,x,y,z) {
    const k=(14-z)/14;
    obj.position.set(x*halfX*k,y*halfY*k,z);
    obj.scale.setScalar(Math.min(1,halfX/7)*Math.sqrt(k));
  }
  let px=0,py=-.62,tx=px,ty=py,drag=null;
  let hp=4,score=0,elapsed=0,immune=0,shotIn=0,spawnIn=0,serial=0;
  let active=false,over=0,won=false,bossIn=false,ui;
  const keys=new Set();
  const goal=6+level*2;
  const chief=enemies[5];
  function spawn(e,x,y,z) {
    e.hp=e.boss?12+level*5:level>1 && serial%3===0?2:1;
    e.full=e.hp;
    e.x=e.base=x;
    e.y=y;
    e.z=z;
    e.phase=serial++*1.74;
    e.cool=1.55+Math.random();
    e.model.visible=true;
  }
  spawn(enemies[0],-.48,.36,-8);
  spawn(enemies[1],.52,.24,-14);
  spawn(enemies[2],.02,.64,-24);
  function layout() {
    place(plane,px,py,0);
    plane.scale.multiplyScalar(.79);
    plane.rotation.x=.33;
    for(const e of enemies) if(e.model.visible) {
      place(e.model,e.x,e.y,e.z);
      if(e.boss) e.model.scale.multiplyScalar(1.72);
    }
  }
  function resize(aspect) {
    camera.aspect=aspect;
    camera.fov=aspect<1?63:48;
    camera.position.set(0,0,14);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    halfY=14*Math.tan(camera.fov*pi/360);
    halfX=halfY*aspect;
    layout();
  }
  function fire(hostile,x,y,z,dx,dy) {
    const b=bolts.find(b=>!b.model.visible && b.hostile===hostile);
    if(!b) return;
    Object.assign(b,{x,y,z,dx,dy});
    b.model.visible=true;
  }
  function start({hud,listen,canvas,finish}) {
    const launch=hud("start-race","スタート","button");
    const status=hud("status"), info=hud("info"), signal=hud("signal");
    ui={finish,status,info,signal};
    listen(launch,"click",()=>{active=true;launch.remove();});
    listen(canvas,"pointerdown",e=>{
      if(!active || drag) return;
      canvas.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    });
    listen(canvas,"pointermove",e=>{
      if(e.pointerId!==drag?.id) return;
      tx=clamp(tx+2.4*(e.clientX-drag.x)/canvas.clientWidth,-.79,.79);
      ty=clamp(ty-2.4*(e.clientY-drag.y)/canvas.clientHeight,-.77,.38);
      drag.x=e.clientX;drag.y=e.clientY;
    });
    listen(canvas,"lostpointercapture",()=>{drag=null;});
    listen(window,"keydown",e=>{if(active && e.key.startsWith("Arrow")){e.preventDefault();keys.add(e.key);}});
    listen(window,"keyup",e=>keys.delete(e.key));
    listen(window,"blur",()=>{keys.clear();drag=null;});
  }
  function damage() {
    if(immune>0 || won) return;
    burst(plane.position,14);
    immune=1.6;
    if(--hp===0) over=1;
  }
  function update(dt) {
    ui.status.textContent="♥".repeat(hp)+"♡".repeat(4-hp);
    ui.info.textContent=bossIn ? "ボス　"+chief.hp+" / "+chief.full : "Lv."+level+"　"+score+" / "+goal;
    if(over) {
      if((over-=dt)<=0) ui.finish(won,won?"そらを まもったよ！":score+"ひき たおしたよ！");
      return;
    }
    elapsed+=dt;
    for(const g of [...islands,...clouds]) {
      g.position.z+=dt*(active?11:2);
      if(g.position.z>15) g.position.z-=140;
    }
    for(const cloud of clouds) {
      const outside=(14-cloud.position.z)*halfX/14;
      cloud.visible=cloud.position.z< -32 || Math.abs(cloud.position.x)>outside+8;
    }
    trails.forEach(t=>t.scale.z=.57+Math.sin(elapsed*39)*.19);
    if(!active) return;
    immune=Math.max(0,immune-dt);
    plane.visible=!immune || Math.floor(immune*10)%2===0;
    tx=clamp(tx+(keys.has("ArrowRight")-keys.has("ArrowLeft"))*dt*1.82,-.79,.79);
    ty=clamp(ty+(keys.has("ArrowUp")-keys.has("ArrowDown"))*dt*1.56,-.77,.38);
    px+=(tx-px)*(1-Math.exp(-dt*14));
    py+=(ty-py)*(1-Math.exp(-dt*14));
    plane.rotation.z=clamp((px-tx)*2.7,-.57,.57);
    shotIn-=dt;
    if(shotIn<=0) {
      shotIn=.15;
      fire(false,px,py+.13,0,0,1.24);
    }
    spawnIn-=dt;
    if(score>=goal && !bossIn) {
      for(const e of enemies) e.model.visible=false;
      spawn(chief,0,.45,-21);
      bossIn=true;
      ui.signal.textContent="ボス！";
    }
    if(!bossIn && spawnIn<=0) {
      const next=enemies.find(e=>!e.boss && !e.model.visible);
      if(next) {
        spawn(next,((serial*3)%7-3)*.21,.73,-29);
        spawnIn=2.25-level*.24;
      }
    }
    for(const e of enemies) {
      if(!e.model.visible) continue;
      const phase=elapsed*(.73+level*.075)+e.phase;
      if(e.boss) {
        e.x=Math.sin(phase)*.57;
        e.z=Math.min(-9,e.z+dt*8);
        e.y=.42+Math.sin(phase*1.6)*.1;
        if(e.z>=-12) ui.signal.textContent="";
      } else {
        e.z+=dt*(3.25+level*.54);
        e.y-=dt*(.16+level*.018);
        e.x=e.base+.125*Math.sin(phase*1.6);
      }
      e.model.rotation.z=Math.sin(phase*1.8)*.19;
      if(e.y<-.94 || e.z>2) {e.model.visible=false; continue;}
      if(Math.abs(e.x-px)<.18 && Math.abs(e.y-py)<.17 && e.z>-3) {
        damage();
        e.model.visible=false;
      }
      if((e.cool-=dt)<=0 && e.y>py+.23) {
        const speed=.45+.06*level;
        const dx=clamp((px-e.x)*speed/(e.y-py),-.43,.43);
        fire(true,e.x,e.y,e.z,dx,-speed);
        if(e.boss && level>=4) {
          for(const offset of [-.32,.32]) fire(true,e.x,e.y,e.z,dx+offset,-speed);
        } else if(e.boss && level>1) fire(true,e.x,e.y,e.z,-dx+.15,-speed);
        e.cool=e.boss?1.7-level*.135:3.6;
      }
    }
    layout();
    for(const b of bolts) {
      if(!b.model.visible) continue;
      b.x+=dt*b.dx;b.y+=dt*b.dy;
      b.z=b.hostile ? Math.min(1,b.z+dt*11) : b.z-dt*18;
      place(b.model,b.x,b.y,b.z);
      if(Math.abs(b.y)>1 || Math.abs(b.x)>1.05) { b.model.visible=false;continue; }
      if(b.hostile) {
        if(Math.abs(b.x-px)<.096 && Math.abs(b.y-py)<.098) {
          b.model.visible=false;
          damage();
        }
        continue;
      }
      for(const e of enemies) {
        if(!e.model.visible) continue;
        const radius=e.model.scale.x*14/(14-e.z);
        if(Math.hypot((b.x-e.x)*halfX,(b.y-e.y)*halfY)>radius*1.3+.16) continue;
        b.model.visible=false;
        burst(e.model.position,5);
        if(--e.hp===0) {
          e.model.visible=false;
          burst(e.model.position,14);
          if(e.boss && hp>0) {won=true;over=.96;ui.signal.textContent="クリア！";}
          else score=Math.min(goal,score+1);
        }
        break;
      }
    }
    for(const spark of sparks) if(spark.bit.visible) {
      spark.bit.position.addScaledVector(spark.v,dt);
      spark.bit.visible=(spark.life-=dt)>0;
    }
  }
  return {...env,start,resize,update};
}
