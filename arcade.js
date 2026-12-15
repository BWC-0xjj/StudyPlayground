"use strict";

function playArcade(deadline, finish) {
  const screen = document.createElement("section");
  screen.className = "arcade";
  screen.innerHTML = `<header><button class="leave"></button><strong></strong><time></time></header>
    <div class="arcade-stage"></div>`;
  document.body.append(screen);
  document.body.classList.add("playing");
  const stage = screen.querySelector(".arcade-stage");
  const title = screen.querySelector("strong");
  const clock = screen.querySelector("time");
  const leave = screen.querySelector(".leave");
  const names = ["おかしグランプリ","きらめきガラス"];
  if (progress.arcade?.edition !== 2 || progress.arcade.deadline !== deadline) {
    progress.arcade = {edition:2,deadline,cleared:[0,0]};
  }
  const cleared = progress.arcade.cleared;
  let runtime, session, closed = false;

  function stop() {
    if (closed) return;
    closed = true;
    clearInterval(timer);
    window.removeEventListener("pageshow",tick);
    document.removeEventListener("visibilitychange",tick);
    session?.abort();
    runtime?.dispose();
    screen.remove();
    document.body.classList.remove("playing");
    finish();
  }

  function tick() {
    const left = Math.ceil((deadline-Date.now())/1000);
    if (left <= 0) return stop();
    clock.textContent = Math.floor(left/60) + ":" + String(left%60).padStart(2,"0");
    clock.classList.toggle("urgent",left <= 60);
  }

  function open(index = -1, result = null) {
    if (closed) return;
    if (Date.now() >= deadline) return stop();
    session?.abort();
    session = new AbortController();
    stage.replaceChildren();
    const menu = index < 0;
    leave.textContent = menu ? "‹ べんきょうへ" : "‹ えらびなおす";
    leave.onclick = menu ? stop : () => open();
    title.textContent = menu ? "ゲームひろば" : names[index];
    if (!runtime) {
      stage.innerHTML = '<p class="arcade-notice">じゅんびちゅう…</p>';
      return;
    }
    if (menu) {
      stage.innerHTML = `<div class="arcade-menu">${names.map((name,i) =>
        `<button><img alt="" src="${runtime.previews[i]}"><span>${name}<small>${cleared[i]===5 ? "クリア！" : "ステージ "+(cleared[i]+1)+" / 5"}</small></span></button>`).join("")}</div>`;
      stage.querySelectorAll("button").forEach((btn,i) => btn.onclick = () => open(i));
      return;
    }
    const level = (cleared[index]%5)+1;
    if (result) {
      const complete = cleared[index]===5;
      stage.innerHTML = `<div class="arcade-result"><div>${"★".repeat(cleared[index])}${"☆".repeat(5-cleared[index])}</div>
        <h2>${complete ? "ぜんぶ クリア！" : result.win ? "ステージ クリア！" : "おしい！"}</h2>
        <p>${result.message}</p>
        <button>${complete ? "ゲームひろばへ" : result.win ? "ステージ "+level+" へ" : "もういちど"}</button></div>`;
      stage.querySelector("button").onclick = () => open(complete ? -1 : index);
      return;
    }
    if (cleared[index]===5) cleared[index]=0;
    const signal = session.signal;
    runtime.play(stage,signal,index,level,(win,message) => {
      if (signal.aborted || closed) return;
      if (Date.now() >= deadline) return stop();
      if (win) {
        cleared[index] = level;
        saveProgress();
      }
      open(index,{win,message});
    });
  }
  const timer = setInterval(tick,250);
  window.addEventListener("pageshow",tick);
  document.addEventListener("visibilitychange",tick);
  tick();
  if (closed) return;
  open();
  import("./games.js?v=3").then(({createGames}) => {
    if (closed) return;
    runtime = createGames();
    open();
  }).catch(error => {
    console.error(error);
    if (!closed) stage.innerHTML = '<p class="arcade-notice">3D ゲームを ひらけませんでした。<br>ブラウザを ひらきなおしてね。</p>';
  });
}
