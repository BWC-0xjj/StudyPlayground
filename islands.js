"use strict";

function playIslands(screen, listen, signal) {
  screen.insertAdjacentHTML("beforeend", `
    <canvas width="960" height="480" aria-label="そらのしま"></canvas>
    <footer><button data-pad="left" aria-label="ひだり">◀</button>
      <button data-pad="right" aria-label="みぎ">▶</button>
      <button data-pad="jump">ジャンプ</button></footer>`);
  const canvas = screen.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  function resize() {
    canvas.width = Math.max(540, Math.min(1100,
      Math.round(480 * canvas.clientWidth / canvas.clientHeight)));
  }
  const held = new Map();
  let jump = 0, grace = 0, frame;
  signal.addEventListener("abort",()=>cancelAnimationFrame(frame));
  listen(document,"visibilitychange",()=>{held.clear(); jump=0;});
  listen(window,"resize",resize);
  resize();
  listen(window,"blur",()=>held.clear());
  function press(id, action) {
    held.set(id,action);
    if (action === "jump") jump = 9;
  }
  screen.querySelectorAll("[data-pad]").forEach(btn=>{
    listen(btn,"pointerdown",e=>{
      e.preventDefault();
      btn.setPointerCapture(e.pointerId);
      press(e.pointerId,btn.dataset.pad);
    });
    listen(btn,"lostpointercapture",e=>held.delete(e.pointerId));
  });
  const keys = {ArrowLeft:"left", ArrowRight:"right", ArrowUp:"jump", Space:"jump"};
  listen(window,"keydown",e=>{
    if (!keys[e.code]) return;
    e.preventDefault();
    if (!e.repeat) press(e.code,keys[e.code]);
  });
  listen(window,"keyup",e=>held.delete(e.code));

  const {Engine,Bodies,Body,Composite} = Matter;
  const engine = Engine.create();
  engine.gravity.y = 1.65;
  let level=0, score=0, hero, tiles, checkpoint, camera, goal, facing=1;
  function spawn() {
    Body.setPosition(hero,{x:checkpoint.position.x,y:checkpoint.bounds.min.y-25});
    Body.setVelocity(hero,{x:0,y:0});
    camera = Math.max(0,hero.position.x-260);
  }
  function build() {
    level++;
    Composite.clear(engine.world,false);
    Engine.clear(engine);
    hero = Bodies.rectangle(0,0,38,44,{friction:0,frictionAir:0,inertia:Infinity});
    let x=0,y=388;
    tiles = Array.from({length:9+Math.min(level,7)},(_,i)=>{
      const w = i===0 ? 300 : randomInt(155,240);
      if (i) y=Math.max(240,Math.min(396,y+randomInt(-1,1)*54));
      const t=Bodies.rectangle(x+w/2,y+110,w,220,{isStatic:true,friction:0});
      t.star=i>0;
      x+=w+randomInt(48,70+Math.min(level*6,42));
      return t;
    });
    checkpoint=tiles[0];
    goal=tiles[tiles.length-1].position.x+35;
    Composite.add(engine.world,[hero,...tiles]);
    screen.querySelector("strong span").textContent=level;
    spawn();
  }
  function update() {
    const actions=Array.from(held.values());
    const dir=Number(actions.includes("right"))-Number(actions.includes("left"));
    if (dir) facing=dir;
    const p=hero.position;
    const floor=tiles.find(t=>Math.abs(p.y+22-t.bounds.min.y)<2 &&
      p.x>t.bounds.min.x-17 && p.x<t.bounds.max.x+17 && hero.velocity.y>=-0.1);
    if (floor) {
      grace=6;
      if (floor.position.x>checkpoint.position.x) checkpoint=floor;
      if (p.x>=goal) return build();
    } else grace--;
    const leap=grace>0 && jump>0;
    if (leap) grace=jump=0;
    jump--;
    Body.setVelocity(hero,{x:dir*5.3,y:leap?-12:Math.min(15,hero.velocity.y)});
    Engine.update(engine,1000/60);
    if (p.y>540 || p.x<0) spawn();
    for (const t of tiles) {
      if (t.star && Math.hypot(t.position.x-p.x,t.bounds.min.y-64-p.y)<48) {
        t.star=false;
        score++;
      }
    }
    camera+=(Math.max(0,p.x-canvas.width*0.29)-camera)*0.12;
  }
  function rect(x,y,w,h,color) {
    ctx.fillStyle=color;
    ctx.fillRect(x,y,w,h);
  }
  function oval(x,y,w,h,color) {
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.ellipse(x,y,w,h,0,0,Math.PI*2);
    ctx.fill();
  }
  function star(x,y) {
    ctx.beginPath();
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5, r=i%2?11:22;
      ctx.lineTo(x+Math.sin(a)*r,y-Math.cos(a)*r);
    }
    ctx.closePath();
    ctx.lineWidth=4;
    ctx.strokeStyle="#dc8618";
    ctx.stroke();
    ctx.fillStyle="#ffe443";
    ctx.fill();
    oval(x-4,y-5,3,4,"white");
  }
  function draw(now) {
    const sky=ctx.createLinearGradient(0,0,0,480);
    sky.addColorStop(0,["#69cefa","#ffac95","#ad9bff"][level%3]);
    sky.addColorStop(1,"#fff6cc");
    rect(0,0,canvas.width,480,sky);
    oval(canvas.width-130,84,48,48,"#fff5ac");
    for(let i=0;i<7;i++){
      const x=(i*241-camera*.18%1687+1687)%1687-140, y=60+i%3*44;
      oval(x,y,72,17,"#fff");
      oval(x-21,y-11,31,25,"#fff");
      oval(x+15,y-17,26,30,"#fff");
      oval(x,490,180,155+i%3*47,"#83cfc5");
      oval(x+115,500,144,120+i%2*53,"#49ac99");
    }
    ctx.save();
    ctx.translate(-camera,0);
    for(const t of tiles) {
      const x=t.bounds.min.x,y=t.bounds.min.y,w=t.bounds.max.x-x;
      if(x+w<camera || x>camera+canvas.width) continue;
      rect(x,y,w,220,"#994e49");
      rect(x+6,y+10,w-12,210,"#da8554");
      for(let j=0;j<5;j++) for(let k=0;k<3;k++)
        rect(x+14+k*w*.29+j%2*17,y+31+j*36,24,12,"#c36d49");
      rect(x-3,y,w+6,23,"#207962");
      rect(x-3,y,w+6,16,"#77d742");
      rect(x-3,y,w+6,5,"#d4f977");
      for(let j=12;j<w-12;j+=33) oval(x+j,y+12,10,8,"#77d742");
      if(t.star) star(t.position.x,y-64+Math.sin(now/220+x)*5);
    }
    const fy=tiles[tiles.length-1].bounds.min.y;
    rect(goal,fy-138,7,138,"white");
    rect(goal+7,fy-135,66,43,"#ef4268");
    oval(goal+3,fy-140,8,8,"#ffce35");
    ctx.translate(hero.position.x,hero.position.y);
    ctx.scale(facing,1);
    const step=Math.abs(hero.velocity.x)>1 ? Math.sin(now/65)*4 : 0;
    oval(-10,18+step,10,5,"#273358");
    oval(10,18-step,10,5,"#273358");
    oval(0,1,22,20,"#17365a");
    oval(0,-4,21,19,"#ff6046");
    oval(4,-5,16,12,"#fff6db");
    oval(-1,-6,2.6,4,"#223451");
    oval(12,-6,2.6,4,"#223451");
    rect(-18,8,34,5,"#ffcf36");
    rect(-31,7,16,6,"#ffcf36");
    oval(0,-24,6,6,"#ffcf36");
    ctx.restore();
    screen.querySelector("b").textContent="★ "+score;
  }
  build();
  let last=performance.now(), lag=0;
  function loop(now) {
    lag+=Math.min(80,now-last);
    last=now;
    while(lag>=1000/60) { update(); lag-=1000/60; }
    draw(now);
    frame=requestAnimationFrame(loop);
  }
  frame=requestAnimationFrame(loop);
}
