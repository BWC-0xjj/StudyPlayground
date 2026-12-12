"use strict";

function playArcade(deadline, finish) {
  const screen = document.createElement("section");
  screen.className = "islands";
  document.body.appendChild(screen);
  document.body.classList.add("playing");
  const games = [
    ["そらのしま", playIslands, '<path fill="#82d951" d="M0 98h84v42H0zm138-26h82v68h-82z"/><path fill="#ac6548" d="M0 110h84v30H0zm138-26h82v56h-82z"/><circle cx="74" cy="53" r="24" fill="#ff6146"/><ellipse cx="79" cy="51" rx="18" ry="13" fill="#fff5dc"/><path d="M76 47v8m12-8v8" stroke="#162341" stroke-width="5"/><path fill="#ffe349" stroke="#d58916" stroke-width="3" d="m169 14 7 14 16 2-12 12 3 16-14-8-15 8 3-16-12-12 17-2z"/>'],
    ["えあわせ", playMemory, '<g transform="rotate(-13 78 70)"><rect x="38" y="21" width="78" height="98" rx="10" fill="#fff"/><circle cx="77" cy="70" r="23" fill="#ff5764"/></g><g transform="rotate(12 144 70)"><rect x="105" y="21" width="78" height="98" rx="10" fill="#fff"/><circle cx="144" cy="70" r="23" fill="#ff5764"/></g>'],
    ["もぐらタッチ", playMoles, moleArt()],
    ...festivalGames
  ];
  const stages = 5;
  if (!progress.arcade || progress.arcade.deadline !== deadline) {
    progress.arcade = {deadline, cleared:[]};
  }
  const cleared = progress.arcade.cleared;
  while (cleared.length < games.length) cleared.push(0);
  let controls, closed = false;
  function stop() {
    if (closed) return;
    closed = true;
    clearInterval(timer);
    controls.abort();
    window.removeEventListener("pageshow",tick);
    document.removeEventListener("visibilitychange",tick);
    screen.remove();
    document.body.classList.remove("playing");
    finish();
  }
  function tick() {
    const left = Math.ceil((deadline-Date.now())/1000);
    if (left <= 0) return stop();
    const clock = screen.querySelector("time");
    clock.textContent = Math.floor(left/60) + ":" + String(left%60).padStart(2,"0");
    clock.style.color = left <= 60 ? "#ffce63" : "white";
  }
  function open(game, result) {
    if (controls) controls.abort();
    controls = new AbortController();
    const signal = controls.signal;
    const listen = (target,event,handler) => target.addEventListener(event,handler,{signal});
    screen.innerHTML = `<header><strong>${game ? game[0] : "ゲームひろば"} <span></span></strong>
      <b></b><time></time><button type="button">${game ? "えらびなおす" : "べんきょうへ"}</button></header>`;
    tick();
    if (closed) return;
    listen(screen.querySelector("header button"),"click",game ? ()=>open() : stop);
    if (game) {
      const index = games.indexOf(game);
      const level = cleared[index]+1;
      if (result) {
        const complete = cleared[index] === stages;
        const allDone = cleared.every(n=>n===stages);
        const title = allDone ? "ぜんぶ クリア！" : complete ? "5ステージ クリア！" :
          result.win ? `ステージ ${level-1} クリア！` : "おしい！";
        const action = allDone ? "べんきょうへ" : complete ? "ゲームひろばへ" :
          result.win ? `ステージ ${level} へ` : "もういちど";
        screen.insertAdjacentHTML("beforeend",`<div class="stage-result">
          <div class="stage-stars">${"★".repeat(cleared[index])}${"☆".repeat(stages-cleared[index])}</div>
          <h2>${title}</h2><p>${result.message}</p><button>${action}</button></div>`);
        listen(screen.querySelector(".stage-result button"),"click",()=>{
          if (allDone) stop();
          else open(complete ? null : game);
        });
        return;
      }
      screen.querySelector("strong span").textContent = level+"/"+stages;
      function endStage(win,message) {
        if (signal.aborted || closed) return;
        if (Date.now() >= deadline) return stop();
        if (win) {
          cleared[index] = level;
          saveProgress();
        }
        open(game,{win,message});
      }
      return game[1](screen,listen,signal,level,endStage);
    }
    screen.insertAdjacentHTML("beforeend",`<div class="arcade-menu">${games.map(([name,,art],i)=>
      `<button ${cleared[i]===stages?"disabled":""}><svg aria-hidden="true" viewBox="0 0 220 140">${art}</svg>
        <span>${name}<small>${cleared[i]===stages?"クリア！":"ステージ "+(cleared[i]+1)+" / "+stages}</small></span></button>`).join("")}</div>`);
    screen.querySelectorAll(".arcade-menu button").forEach((btn,i)=>listen(btn,"click",()=>open(games[i])));
  }
  const timer = setInterval(tick,250);
  window.addEventListener("pageshow",tick);
  document.addEventListener("visibilitychange",tick);
  open();
}

function playMemory(screen,listen,signal,level,endStage) {
  const faces = ["●","▲","★","♥","◆","✿","☀","♫"];
  const colors = ["#e83e57","#12895d","#da8b01","#db4787","#116bc8","#8944bd","#f26820","#097d85"];
  const board = document.createElement("div");
  board.className = "pairs-board";
  screen.appendChild(board);
  let first, matched, locked, delay;
  let chances=[8,8,8,7,7][level-1];
  const counter=screen.querySelector("b");
  const size=3+level;
  function refresh() {
    counter.textContent=`♥ ${chances}　${matched}/${size}`;
  }
  signal.addEventListener("abort",()=>clearTimeout(delay));
  function deal() {
    first = null;
    matched = 0;
    locked = false;
    const deck = shuffle(faces.map((_,i)=>i)).slice(0,size);
    refresh();
    board.innerHTML = shuffle(deck.concat(deck)).map((id,i)=>
      `<button data-face="${id}" aria-label="カード ${i+1}" style="--ink:${colors[id]}">?</button>`).join("");
  }
  listen(board,"click",e=>{
    const card = e.target.closest("button");
    if (!card || locked || card.disabled) return;
    card.disabled = true;
    card.textContent = faces[card.dataset.face];
    if (!first) { first=card; return; }
    if (first.dataset.face === card.dataset.face) {
      first.classList.add("found");
      card.classList.add("found");
      first = null;
      const total = board.children.length/2;
      matched++;
      refresh();
      if (matched === total) {
        locked = true;
        delay = setTimeout(()=>endStage(true,total+"ペア そろったね！"),500);
      }
    } else {
      locked = true;
      chances--;
      refresh();
      delay = setTimeout(()=>{
        if (!chances) return endStage(false,`${matched}ペア そろったよ。ばしょを おぼえてみよう！`);
        for (const item of [first,card]) {
          item.disabled = false;
          item.textContent = "?";
        }
        first = null;
        locked = false;
      },850);
    }
  });
  deal();
}

function moleArt() {
  return `<ellipse cx="110" cy="107" rx="87" ry="21" fill="#426f53"/>
    <ellipse cx="110" cy="104" rx="79" ry="18" fill="#392b3c"/>
    <g class="mole"><path d="M51 105V76a59 59 0 0 1 118 0v29Q110 127 51 105" fill="#985236"/>
    <ellipse cx="110" cy="85" rx="34" ry="24" fill="#ffe3b6"/>
    <ellipse cx="110" cy="72" rx="15" ry="10" fill="#f67179"/>
    <path d="M80 55v9m60-9v9" stroke="#281c32" stroke-width="10" stroke-linecap="round"/>
    <path d="M101 90q9 10 18 0" stroke="#492736" stroke-width="4" fill="none"/>
    <g fill="#ffb990"><ellipse cx="57" cy="109" rx="17" ry="11"/><ellipse cx="163" cy="109" rx="17" ry="11"/></g></g>`;
}

function playMoles(screen,listen,signal,level,endStage) {
  const board = document.createElement("div");
  board.className = "mole-board";
  screen.appendChild(board);
  board.innerHTML = Array.from({length:9},(_,i)=>
    `<button aria-label="あな ${i+1}"><svg viewBox="0 0 220 140">${moleArt()}</svg></button>`).join("");
  const target = 4+level;
  const speed = [1800,1500,1400,1200,1050][level-1];
  let active, previous, delay, score=0;
  function pop() {
    const next = Array.from(board.children).filter(btn=>btn!==previous);
    active = next[randomInt(0,next.length-1)];
    active.classList.add("up");
    const others=shuffle(Array.from(board.children).filter(btn=>btn!==active));
    const traps=level<3 ? 0 : level===5 ? 2 : 1;
    for (const trap of others.slice(0,traps)) {
      trap.classList.add("up","trap");
      trap.setAttribute("aria-label","タッチしないで");
    }
    delay = setTimeout(miss,speed);
  }
  function miss() {
    if (!document.hidden) endStage(false,`${score} / ${target} ひき。にげちゃった！`);
  }
  listen(document,"visibilitychange",()=>{
    clearTimeout(delay);
    if (!document.hidden) delay=active ? setTimeout(miss,speed) : setTimeout(pop,300);
  });
  const counter = screen.querySelector("b");
  counter.textContent="0/"+target;
  listen(board,"click",e=>{
    if (!active || !e.target.closest("button")) return;
    if (e.target.closest(".trap")) return endStage(false,"ばつじるしは タッチしないよ。");
    if (e.target.closest("button")!==active) return endStage(false,"ちがう あなだったよ。");
    clearTimeout(delay);
    active.classList.remove("up");
    board.querySelectorAll(".trap").forEach(btn=>{
      btn.classList.remove("trap","up");
      btn.setAttribute("aria-label","あな "+(Array.from(board.children).indexOf(btn)+1));
    });
    previous=active;
    active=null;
    counter.textContent=++score+"/"+target;
    if (score===target) return endStage(true,target+"ひき ぜんぶ タッチ！");
    delay=setTimeout(pop,randomInt(220,490));
  });
  signal.addEventListener("abort",()=>clearTimeout(delay));
  pop();
}
