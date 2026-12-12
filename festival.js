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

function festival(kind) {
  return (screen,listen,signal,level,endStage)=>{
    const circus = kind==="circus", race = kind==="race";
    const width = circus ? 800 : 540;
    const lanes = race ? 3 : 5;
    const center = lane => 90+(width-180)*(lane+.5)/lanes;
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
        <g id="item" color="#ff4555">${race?racer:circus?hoop:apple}</g>
        <g id="player" color="#ffee46">${race?racer:circus?acrobat:basket}</g>
      </svg>
      <footer class="${circus?"leap":"steer"}">${circus?'<button>ジャンプ</button>':'<button aria-label="ひだり">◀</button><button aria-label="みぎ">▶</button>'}</footer>`);
    const scene=screen.querySelector(".festival");
    const player=scene.querySelector("#player"), item=scene.querySelector("#item");
    const road=scene.querySelector("#road"), counter=screen.querySelector("b");
    let lane=Math.floor(lanes/2), x=center(lane), jumpTime=1, score=0, lives=3;
    let distance=0, nextLane=lane, travel=0, flash=0;
    function move(direction) {
      if (circus) {
        if (jumpTime>=.88) jumpTime=0;
      } else lane=Math.max(0,Math.min(lanes-1,lane+direction));
    }
    screen.querySelectorAll("footer button").forEach((btn,i)=>listen(btn,"click",()=>move(i?1:-1)));
    listen(window,"keydown",e=>{
      if (!["ArrowLeft","ArrowRight","ArrowUp","Space"].includes(e.code)) return;
      e.preventDefault();
      if (!e.repeat && (circus || e.code==="ArrowLeft" || e.code==="ArrowRight")) move(e.code==="ArrowLeft"?-1:1);
    });
    function steer(e) {
      const point=scene.createSVGPoint();
      point.x=e.clientX;
      point.y=e.clientY;
      const localX=point.matrixTransform(scene.getScreenCTM().inverse()).x;
      lane=Math.max(0,Math.min(lanes-1,Math.floor((localX-90)*lanes/360)));
    }
    listen(scene,"pointerdown",e=>{
      if (circus) return move(0);
      scene.setPointerCapture(e.pointerId);
      steer(e);
    });
    listen(scene,"pointermove",e=>{ if (!circus && scene.hasPointerCapture(e.pointerId)) steer(e); });
    function reset() {
      distance=0;
      if (race) nextLane=lane;
      else if (!circus) {
        nextLane=(nextLane+randomInt(1,lanes-1))%lanes;
        item.style.color=["#f43653","#ff8b19","#a542c0"][randomInt(0,2)];
      }
      counter.textContent=`♥ ${lives}　${score}/${target}`;
    }
    const speed=(circus?220:180)+level*(circus?54:44);
    function place(shape,px,py) {
      shape.setAttribute("transform",`translate(${px} ${py})`);
    }
    function step(dt) {
      distance+=speed*dt;
      travel+=speed*dt;
      jumpTime+=dt;
      flash-=dt;
      player.style.opacity=flash>0?".4":"1";
      x+=Math.sign(center(lane)-x)*Math.min(Math.abs(center(lane)-x),dt*700);
      const height=jumpTime<.88?160*Math.sin(Math.PI*jumpTime/.88):0;
      if (road) road.setAttribute("transform",`translate(0 ${travel*1.8%80})`);
      if (circus) {
        place(player,152,450-height);
        place(item,840-distance,310);
      } else {
        place(player,x,500);
        place(item,center(nextLane),distance-45);
      }
      // Judge at the hoop centre, basket rim or the first overlap of the cars.
      if (distance < (circus?688:race?470:522)) return;
      const gap=Math.abs(x-center(nextLane));
      const success=circus ? height>107 : race ? gap>53 : gap<65;
      if (success) score++;
      else { lives--; flash=.32; }
      if (!lives) return endStage(false,`${score} / ${target}　もうすこし！`);
      if (score===target) return endStage(true,race?"ゴール！":circus?"ジャンプ だいせいこう！":"ぜんぶ キャッチ！");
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
