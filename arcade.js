"use strict";

function playArcade(deadline, finish) {
  const screen = document.createElement("section");
  screen.className = "islands";
  document.body.appendChild(screen);
  document.body.classList.add("playing");
  const games = [
    ["そらのしま", playIslands, '<path fill="#82d951" d="M0 98h84v42H0zm138-26h82v68h-82z"/><path fill="#ac6548" d="M0 110h84v30H0zm138-26h82v56h-82z"/><circle cx="74" cy="53" r="24" fill="#ff6146"/><ellipse cx="79" cy="51" rx="18" ry="13" fill="#fff5dc"/><path d="M76 47v8m12-8v8" stroke="#162341" stroke-width="5"/><path fill="#ffe349" stroke="#d58916" stroke-width="3" d="m169 14 7 14 16 2-12 12 3 16-14-8-15 8 3-16-12-12 17-2z"/>'],
    ["えあわせ", playMemory, '<g transform="rotate(-13 78 70)"><rect x="38" y="21" width="78" height="98" rx="10" fill="#fff"/><circle cx="77" cy="70" r="23" fill="#ff5764"/></g><g transform="rotate(12 144 70)"><rect x="105" y="21" width="78" height="98" rx="10" fill="#fff"/><circle cx="144" cy="70" r="23" fill="#ff5764"/></g>'],
    ["もぐらタッチ", playMoles, moleArt()]
  ];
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
  function open(game) {
    if (controls) controls.abort();
    controls = new AbortController();
    const signal = controls.signal;
    const listen = (target,event,handler) => target.addEventListener(event,handler,{signal});
    screen.innerHTML = `<header><strong>${game ? game[0] : "ゲームひろば"} <span></span></strong>
      <b></b><time></time><button type="button">${game ? "えらびなおす" : "べんきょうへ"}</button></header>`;
    tick();
    if (closed) return;
    listen(screen.querySelector("header button"),"click",game ? ()=>open() : stop);
    if (game) return game[1](screen,listen,signal);
    screen.insertAdjacentHTML("beforeend",`<div class="arcade-menu">${games.map(([name,,art])=>
      `<button><svg aria-hidden="true" viewBox="0 0 220 140">${art}</svg>${name}</button>`).join("")}</div>`);
    screen.querySelectorAll(".arcade-menu button").forEach((btn,i)=>listen(btn,"click",()=>open(games[i])));
  }
  const timer = setInterval(tick,250);
  window.addEventListener("pageshow",tick);
  document.addEventListener("visibilitychange",tick);
  open();
}

function playMemory(screen,listen,signal) {
  const faces = ["●","▲","★","♥","◆","✿","☀","♫"];
  const colors = ["#e83e57","#12895d","#da8b01","#db4787","#116bc8","#8944bd","#f26820","#097d85"];
  const board = document.createElement("div");
  board.className = "pairs-board";
  screen.appendChild(board);
  let level = 1, first, matched, locked, delay;
  signal.addEventListener("abort",()=>clearTimeout(delay));
  function deal() {
    first = null;
    matched = 0;
    locked = false;
    const size = Math.min(8,4+level);
    const deck = shuffle(faces.map((_,i)=>i)).slice(0,size);
    screen.querySelector("strong span").textContent = level;
    screen.querySelector("b").textContent = "0/"+size;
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
      screen.querySelector("b").textContent = ++matched + "/" + total;
      if (matched === total) {
        screen.querySelector("b").textContent = "クリア！";
        level++;
        delay = setTimeout(deal,1300);
      }
    } else {
      locked = true;
      delay = setTimeout(()=>{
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

function playMoles(screen,listen,signal) {
  const board = document.createElement("div");
  board.className = "mole-board";
  screen.appendChild(board);
  board.innerHTML = Array.from({length:9},(_,i)=>
    `<button aria-label="あな ${i+1}"><svg viewBox="0 0 220 140">${moleArt()}</svg></button>`).join("");
  let active, delay, score=0, streak=0;
  function pop() {
    if (active) {
      active.classList.remove("up");
      streak=0;
    }
    const next = Array.from(board.children).filter(btn=>btn!==active);
    active = next[randomInt(0,next.length-1)];
    active.classList.add("up");
    delay = setTimeout(pop,Math.max(650,1600-score*18));
  }
  screen.querySelector("b").textContent="★ 0";
  listen(board,"click",e=>{
    if (!active || e.target.closest("button")!==active) return;
    clearTimeout(delay);
    active.classList.remove("up");
    active=null;
    streak++;
    score+=streak%5===0 ? 3 : 1;
    screen.querySelector("b").textContent="★ "+score;
    delay=setTimeout(pop,260);
  });
  signal.addEventListener("abort",()=>clearTimeout(delay));
  pop();
}
