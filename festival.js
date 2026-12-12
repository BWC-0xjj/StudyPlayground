"use strict";

const racer = `<g stroke="#192947" stroke-width="4">
  <rect x="-32" y="-32" width="64" height="19" rx="6" fill="#233044"/>
  <rect x="-32" y="15" width="64" height="21" rx="6" fill="#233044"/>
  <rect x="-23" y="-43" width="46" height="84" rx="12" fill="currentColor"/>
  <path d="M0-41V38" stroke="#fff" stroke-width="8"/>
  <path d="M-15-17Q0-24 15-17L18-3H-18Z" fill="#87eaff"/>
  <rect x="-27" y="28" width="54" height="10" rx="3" fill="currentColor"/>
  <path stroke="#fff5a3" d="M-19-35h9m20 0h9"/></g>`;
const acrobat = `<path d="M-23 7L0 18 24 1M-17 34L0 18 20 33" stroke="#ffbb40" stroke-linecap="round" stroke-width="10" fill="none"/>
  <circle cy="16" r="12" fill="#04b8c2"/><circle cy="-8" r="21" fill="#fff2cc"/>
  <path d="M-17-24L-8-49 12-26" fill="#f54e68"/><circle cx="-8" cy="-48" r="6" fill="#ffd753"/>
  <path d="M-6-14v6m17-6v6" stroke="#192947" stroke-width="5" stroke-linecap="round"/>
  <circle cx="4" cy="-3" r="6" fill="#f43d51"/>`;
const apple = `<path d="M0-12Q-34-28-24 6Q-16 30 0 21Q19 30 25 4Q31-26 0-12" fill="currentColor"/>
  <path d="M0-10Q-3-32 20-30Q19-14 0-10" fill="#22875a"/><ellipse cx="-13" cy="-4" rx="4" ry="7" fill="#fff" opacity=".75"/>`;
const basket = `<path d="M-46 5Q0-72 46 5" stroke="#864322" stroke-width="8" fill="none"/>
  <path d="M-60 0H60L46 41H-46Z" fill="#ffb238" stroke="#ac5729" stroke-width="5"/>
  <path d="M-30 3L-24 39M0 3V40M30 3L24 39M-52 21H52" stroke="#dd7529" stroke-width="5"/>
  <rect x="-64" y="-6" width="128" height="12" rx="6" fill="#a44b27"/>`;
const hoop = `<ellipse rx="24" ry="69" fill="none" stroke="#ff7547" stroke-width="13"/>
  <ellipse rx="24" ry="69" fill="none" stroke="#fff485" stroke-width="9" stroke-dasharray="12 12"/>`;

const festivalGames = [
  ["カーレース",festival("race"),`<rect width="220" height="140" fill="#60ca86"/><path d="M45 0H175V140H45Z" fill="#445571"/>
   <path d="M78 0V140M142 0V140" stroke="white" stroke-width="4" stroke-dasharray="15 10"/>
   <g transform="translate(110 70) rotate(12)" color="#ff4545">${racer}</g>`],
  ["サーカス",festival("circus"),`<rect width="220" height="140" fill="#753d93"/><path fill="#ef4163" d="M0 0H220V140L184 90 198 30H22L36 90 0 140Z"/>
   <g transform="translate(143 72) scale(.8)">${hoop}</g><g transform="translate(89 77) rotate(-14)">${acrobat}</g>`],
  ["フルーツキャッチ",festival("fruit"),`<rect width="220" height="140" fill="#ffe397"/>
   <g transform="translate(78 48)" color="#ed394e">${apple}</g><g transform="translate(142 40)" color="#ff8a14">${apple}</g>
   <g transform="translate(110 86)">${basket}</g>`]
];

// Six lanes, 72 units apart. Three lanes clear the entire basket plus both objects.
function fruitDrop(previous,level,score) {
  const paths=[];
  const diagonal=level>=4 && score%2===1;
  for (let end=0;end<6;end++) {
    if (end===previous || Math.abs(end-previous)>3) continue;
    for (const start of diagonal ? [end-1,end+1] : [end]) {
      if (start<0 || start>5) continue;
      const safe=[0,1,2,3,4,5].filter(i=>Math.abs(i-start)>=3 && Math.abs(i-end)>=3);
      if (safe.length) paths.push({start,end,safe});
    }
  }
  const path=paths[randomInt(0,paths.length-1)];
  const obstacle=level>=3 || (level===2 && score%2);
  return {start:path.start,end:path.end,stone:obstacle ? path.safe[randomInt(0,path.safe.length-1)] : -1};
}

function festival(kind) {
  return (screen,listen,signal,level,endStage)=>{
    const circus = kind==="circus", race = kind==="race";
    const width = circus ? 800 : 540;
    const lanes = race ? 3 : 6;
    const center = lane => race ? 150+120*lane : 90+72*lane;
    const target = level+4;
    const background = race ? `
      <rect width="540" height="600" fill="#64c480"/>
      <path d="M90 0H450V600H90Z" fill="#3c4964"/>
      <path d="M86 0V600M454 0V600" stroke="white" stroke-width="12"/>
      <g id="road"><path d="M86-80V600M454-80V600" stroke="#fc5358" stroke-width="12" stroke-dasharray="40 40"/>
      <path d="M210-80V600M330-80V600" stroke="#fff" stroke-width="5" stroke-dasharray="40 40"/>
      ${Array.from({length:9},(_,i)=>`<g transform="translate(0 ${80*i-40})"><circle cx="38" r="26" fill="#197454"/><circle cx="502" r="26" fill="#197454"/><circle cx="34" cy="-7" r="20" fill="#a1df55"/><circle cx="498" cy="-7" r="20" fill="#a1df55"/></g>`).join("")}</g>`
    : circus ? `
      <rect width="800" height="600" fill="#482775"/>
      <path d="M100 0L600 500H180ZM700 0L200 500H620Z" fill="#ffcf98" opacity=".17"/>
      <path fill="#de3056" d="M0 0H800V600L733 319Q694 210 750 65H50Q106 210 67 319L0 600Z"/>
      ${Array.from({length:10},(_,i)=>`<circle cx="${40+80*i}" cy="9" r="56" fill="${i%2?"#ffce55":"#ff6471"}"/><circle cx="${40+80*i}" cy="66" r="8" fill="#fff3ab"/>`).join("")}
      <rect y="490" width="800" height="110" fill="#e64557"/><path d="M0 490H800M0 571H800" stroke="#ffd35c" stroke-width="12"/>
      <path d="M0 495L50 565 100 495 150 565 200 495 250 565 300 495 350 565 400 495 450 565 500 495 550 565 600 495 650 565 700 495 750 565 800 495" fill="#ff9365"/>`
    : `<rect width="540" height="600" fill="#9ee6ff"/>
      <circle cx="408" cy="114" r="53" fill="#ffed92"/>
      <path d="M0 430Q135 294 335 452Q465 346 540 394V600H0" fill="#81ce73"/>
      <path d="M0 503Q280 421 540 517V600H0" fill="#c0e871"/>
      <path d="M23 0V477M517 0V466" stroke="#91502d" stroke-width="44"/>
      ${Array.from({length:8},(_,i)=>`<circle cx="${i*78}" cy="0" r="${60+i%3*12}" fill="${i%2?"#33ad66":"#23894e"}"/>`).join("")}`;
    screen.insertAdjacentHTML("beforeend",`
      <svg class="festival" viewBox="0 0 ${width} 600">
        ${background}
        <g id="item" color="#ff4555">${race?racer:circus?"":apple}</g>
        ${race ? `<g id="pothole">
          <path d="M-40-8l-12-12 9-10m82 38 12 9-6 12M9-24l7-12 11-3" stroke="#172033" stroke-width="5" fill="none"/>
          <ellipse rx="46" ry="34" fill="#202839" stroke="#ffcd36" stroke-width="7"/>
          <ellipse rx="46" ry="34" fill="none" stroke="#191c29" stroke-width="7" stroke-dasharray="13 12"/>
          <path d="M-39-4l12-17 23-5 18 5 17 1 9 19-12 18-22 9-25-4-16-10Z" fill="#090e1b"/>
          <path d="M-36 9l19 6 22 3 22-7 11-11-10 17-22 9-25-4Z" fill="#6e798c"/>
        </g>` : ""}
        ${!race && !circus ? `<g id="stone">
          <path d="M-28 6L-18-21 9-29 28-7 22 22-14 26Z" fill="#455167" stroke="#192337" stroke-width="5"/>
          <path d="M-11-12L12 12M12-12L-11 12" stroke="#ffdad5" stroke-width="8"/>
        </g>` : ""}
        <g id="player" color="#ffee46">${race?racer:circus?acrobat:basket}</g>
        ${!race && !circus ? '<text id="catch-note" x="270" y="580" text-anchor="middle" font-size="26" font-weight="bold" fill="#193553"></text>' : ""}
      </svg>
      <footer class="${circus?"leap":"steer"}">${circus?'<button>すすむ ▶</button><button>ジャンプ</button>':'<button aria-label="ひだり">◀</button><button aria-label="みぎ">▶</button>'}</footer>`);
    const scene=screen.querySelector(".festival");
    const player=scene.querySelector("#player"), item=scene.querySelector("#item");
    const road=scene.querySelector("#road"), counter=screen.querySelector("b");
    const pit=scene.querySelector("#pothole");
    const stone=scene.querySelector("#stone");
    const note=scene.querySelector("#catch-note");
    let stoneLane=-1, drift=0;
    let pitLane=-1;
    if (circus) return runCircus(screen,listen,signal,level,endStage,target);
    let lane=Math.floor(lanes/2), x=center(lane), score=0, lives=3;
    let distance=0, nextLane=lane, travel=0, flash=0;
    function move(direction) {
      lane=Math.max(0,Math.min(lanes-1,lane+direction));
    }
    screen.querySelectorAll("footer button").forEach((btn,i)=>listen(btn,"click",()=>move(i?1:-1)));
    listen(window,"keydown",e=>{
      if (!["ArrowLeft","ArrowRight","ArrowUp","Space"].includes(e.code)) return;
      e.preventDefault();
      if (!e.repeat && (e.code==="ArrowLeft" || e.code==="ArrowRight")) move(e.code==="ArrowLeft"?-1:1);
    });
    function steer(e) {
      const point=scene.createSVGPoint();
      point.x=e.clientX;
      point.y=e.clientY;
      const localX=point.matrixTransform(scene.getScreenCTM().inverse()).x;
      lane=Math.max(0,Math.min(lanes-1,Math.round((localX-center(0))/(center(1)-center(0)))));
    }
    listen(scene,"pointerdown",e=>{
      scene.setPointerCapture(e.pointerId);
      steer(e);
    });
    listen(scene,"pointermove",e=>{ if (scene.hasPointerCapture(e.pointerId)) steer(e); });
    function reset() {
      distance=0;
      if (race) {
        nextLane=lane;
        // Keep an adjacent escape lane. A new wave starts only after both obstacles exit.
        const safeLane=lane===1 ? randomInt(0,1)*2 : 1;
        const hasPit=level>=4 || (level===3 ? score%3!==0 : (score+1)%(4-level)===0);
        pitLane=hasPit ? 3-nextLane-safeLane : -1;
        if (hasPit && randomInt(0,1)) [nextLane,pitLane]=[pitLane,nextLane];
        pit.style.display=hasPit ? "" : "none";
        if (hasPit) place(pit,center(pitLane),-45);
        place(item,center(nextLane),-45);
      }
      else {
        const drop=fruitDrop(lane,level,score);
        nextLane=drop.start;
        drift=drop.end-drop.start;
        stoneLane=drop.stone;
        stone.style.display=stoneLane<0?"none":"";
        if (stoneLane>=0) place(stone,center(stoneLane),-45);
        place(item,center(nextLane),-45);
        item.style.color=["#f43653","#ff8b19","#a542c0"][randomInt(0,2)];
      }
      counter.textContent=(race?"":"♥ "+lives+"　")+score+"/"+target;
    }
    const speed=180+level*44;
    // Road markings and pits move at the player's speed. Cars close at relative speed.
    const roadSpeed=speed*1.4;
    function place(shape,px,py) {
      shape.setAttribute("transform",`translate(${px} ${py})`);
    }
    function step(dt) {
      distance+=speed*dt;
      travel+=roadSpeed*dt;
      flash-=dt;
      player.style.opacity=flash>0?".4":"1";
      x+=Math.sign(center(lane)-x)*Math.min(Math.abs(center(lane)-x),dt*700);
      if (road) road.setAttribute("transform",`translate(0 ${travel%80})`);
      place(player,x,500);
      if (note && distance>speed*.85 && note.textContent) note.textContent="";
      const itemX=center(nextLane+drift*Math.min(1,distance/280));
      place(item,itemX,distance-45);
      if (stoneLane>=0) place(stone,center(stoneLane),distance-45);
      const gap=Math.abs(x-itemX);
      if (race) {
        const dy=Math.abs(distance-45-500);
        if (pitLane>=0) {
          const pitY=distance*(roadSpeed/speed)-45;
          place(pit,center(pitLane),pitY);
          // Test the car body against the oval opening, excluding the warning stripe.
          const dx=Math.max(0,Math.abs(x-center(pitLane))-30);
          if (Math.hypot(dx/40,Math.max(0,Math.abs(pitY-500)-40)/27)<=1) {
            return endStage(false,`あなに おちた！ ${score} / ${target}`);
          }
        }
        // The wheels are wider than the nose and tail.
        if ((dy<=88 && gap<=50) || (dy<=81 && gap<=59) || (dy<=72 && gap<=68)) {
          return endStage(false,`ぶつかった！ ${score} / ${target}`);
        }
        if (distance-45 < 600+45) return;
        if (++score===target) return endStage(true,"ゴール！");
        return reset();
      }
      if (distance < 522) return;
      const caughtStone=stoneLane>=0 && Math.abs(x-center(stoneLane))<=60;
      if (gap<=60) {
        score++;
        note.textContent="ナイスキャッチ！";
      } else {
        lives--;
        flash=.32;
        note.textContent=caughtStone?"いしに あたった！":"おとしちゃった！";
      }
      if (!lives) return endStage(false,`${note.textContent}　${score} / ${target}`);
      if (score===target) return endStage(true,"ぜんぶ キャッチ！");
      reset();
    }
    let frame, last=performance.now();
    function animate(now) {
      step(Math.min(.05,(now-last)/1000));
      last=now;
      if (!signal.aborted) frame=requestAnimationFrame(animate);
    }
    signal.addEventListener("abort",()=>cancelAnimationFrame(frame));
    reset();
    animate(last);
  };
}

function runCircus(screen,listen,signal,level,endStage,target) {
  const course=screen.querySelector("#item");
  const player=screen.querySelector("#player");
  const counter=screen.querySelector("b");
  const [forward,leap]=screen.querySelectorAll("footer button");
  const speed=205+level*25;
  const duration=.96;
  const radius=98-level*5;
  // Even the shortest gap leaves time to land before the next take-off mark.
  const rings=[450];
  for (let i=1;i<target;i++) {
    const minGap=Math.max(375,Math.ceil(speed*(duration+.35)));
    const gap=level===1 ? 458 : randomInt(minGap,540);
    rings.push(rings[i-1]+gap);
  }
  const goal=rings[target-1]+350;
  const marker=speed*duration/2;
  course.innerHTML=rings.map(pos=>`
    <g transform="translate(${pos} 305)">
      <path d="M0 ${radius}V181" stroke="#ffdb75" stroke-width="7"/>
      <g transform="scale(1 ${radius/69})">${hoop}</g>
      <path d="M${-marker-27} 174l27-16 27 16" stroke="#fff385" stroke-width="10" fill="none"/>
    </g>`).join("")+`
    <g transform="translate(${goal} 490)">
      <path d="M0 0V-280" stroke="white" stroke-width="10"/>
      <path d="M0-280H150L130-245 150-210H0Z" fill="#ffce40"/>
      <text x="12" y="-236" font-size="30" font-weight="bold" fill="#44266c">ゴール</text>
    </g>`;
  let pos=150, air=0, passed=0, frame, last=performance.now();
  const moving=new Set();
  function jump() {
    if (!air) air=duration;
  }
  listen(forward,"pointerdown",e=>{
    forward.setPointerCapture(e.pointerId);
    moving.add(e.pointerId);
  });
  listen(forward,"lostpointercapture",e=>moving.delete(e.pointerId));
  listen(leap,"pointerdown",jump);
  listen(window,"keydown",e=>{
    if (!["ArrowRight","ArrowUp","Space"].includes(e.code)) return;
    e.preventDefault();
    if (e.code==="ArrowRight") moving.add("key");
    else if (!e.repeat) jump();
  });
  listen(window,"keyup",e=>{ if (e.code==="ArrowRight") moving.delete("key"); });
  listen(window,"blur",()=>moving.clear());
  listen(document,"visibilitychange",()=>moving.clear());
  signal.addEventListener("abort",()=>cancelAnimationFrame(frame));
  function animate(now) {
    const dt=Math.min(.05,(now-last)/1000);
    last=now;
    pos+=speed*(moving.size ? dt : Math.min(air,dt));
    air=Math.max(0,air-dt);
    const y=450-145*Math.sin(Math.PI*air/duration);
    const camera=Math.min(pos-150,goal-640);
    course.setAttribute("transform",`translate(${-camera} 0)`);
    const tilt=air?0:moving.size?Math.sin(pos/10)*7:0;
    player.setAttribute("transform",`translate(${pos-camera} ${y}) rotate(${tilt})`);
    if (passed<target) {
      const offset=pos-rings[passed];
      if (Math.abs(offset)<=22 && (y-53<=305-radius+7 || y+39>=305+radius-7)) {
        return endStage(false,`わに ぶつかった！ ${passed} / ${target}`);
      }
      if (offset>22) passed++;
    }
    counter.textContent=passed+"/"+target;
    if (pos>=goal && passed===target) return endStage(true,"ゴール！ ぜんぶ くぐれたね！");
    frame=requestAnimationFrame(animate);
  }
  animate(last);
}
