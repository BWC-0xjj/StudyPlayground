"use strict";

const classBack = '<button type="button" class="ghost-button" data-class-back>← きょうしつ</button>';
const lessons = [
  ["decimal","🥤","しょうすう"], ["fraction","🍕","ぶんすう"], ["clock","⏰","とけい"],
  ["length","📏","ながさ"], ["weight","⚖️","おもさ"], ["blocks","🧱","つみき"],
  ["money","👛","おかいもの"], ["divide","🍓","わけっこ"], ["match","🃏","たんいペア"],
  ["age","↔","としくらべ"]
];

function studyDays() {
  const dates = Object.keys(progress.daily).filter(key => progress.daily[key].count).sort();
  let best = 0, streak = 0, last;
  for (const date of dates) {
    const day = Date.parse(date);
    streak = day - last === 86400000 ? streak + 1 : 1;
    best = Math.max(best,streak);
    last = day;
  }
  return best;
}

function renderLearnMode() {
  const done = progress.lessons || {};
  const total = Object.values(progress.daily).reduce((sum,day) => sum + (day.count || 0),0);
  const words = englishWords.filter(w => progress.achieved[w.key]).length;
  const awards = [
    ["🥉","はじめの 50もん",total,50],
    ["🥈","300もん マスター",total,300],
    ["🌎","えいご マスター",words,englishWords.length],
    ["🔥","7日 れんぞく",studyDays(),7]
  ];
  el.gameArea.innerHTML = `<section class="classroom">
    <h2>まなびの きょうしつ <small>🏅 ${lessons.filter(([id]) => done[id]).length} / ${lessons.length}</small></h2>
    <div class="lesson-grid">${lessons.map(([id,icon,name]) =>
      `<button type="button" data-learn-topic="${id}"><span>${icon}</span>${name}${done[id] ? "<i aria-label='クリア'>🏅</i>" : ""}</button>`).join("")}
    </div>
    <h3>マイバッジ</h3>
    <div class="awards">${awards.map(([icon,label,n,max]) =>
      `<div><span class="${n>=max?"earned":""}">${icon}</span>${label}<strong>${Math.min(n,max)} / ${max}</strong>
        <progress aria-label="${label}" value="${Math.min(n,max)}" max="${max}"></progress></div>`).join("")}</div>
  </section>`;
}

function ageText(text) {
  return renderUnitText(text).replace(/より/g, "<mark class='age-yori'>より</mark>");
}

function ageDiagram(people) {
  return `<div class="age-diagram">
    <div>${renderUnitText("年下")}<i aria-hidden="true"></i>${renderUnitText("年上")}</div>
    <ol>${people.map(([name,n])=>`<li>${name}<b>${n}さい</b></li>`).join("")}</ol>
  </div>`;
}

function renderAgeLesson() {
  el.gameArea.innerHTML = `${classBack}<section class="lab age-lesson">
    <h2>${ageText("「より」の 前の 人と くらべよう")}</h2>
    ${ageDiagram([["ゆい",7],["れん",10]])}
    <div aria-live="polite"><p></p><b></b></div>
    <button type="button" class="ghost-button" data-reverse>ふたりを 入れかえる</button>
    <button type="button" class="primary-button" data-start-quiz>としくらべに ちょうせん</button>
  </section>`;
  const lesson = el.gameArea.querySelector(".age-lesson");
  let reverse = false;
  function show() {
    lesson.querySelector("p").innerHTML = ageText(reverse ? "ゆいは れんより 3さい 年下。" : "れんは ゆいより 3さい 年上。");
    lesson.querySelector("div[aria-live] b").textContent = reverse ? "ゆいは 10 − 3 = 7さい" : "れんは 7 + 3 = 10さい";
  }
  lesson.querySelector("[data-reverse]").onclick = () => { reverse=!reverse; show(); };
  show();
}

function blockWall(width,height) {
  return `<div class="block-wall" style="grid-template-columns:repeat(${width},1fr)" aria-label="つみきの かべ">
    ${"<i></i>".repeat(width*height)}</div>`;
}

const labs = {
  length: [1,10,"リボンを 1 m まで のばそう", n => [
    `<div class="ribbon"><b style="width:${10*n}%"></b></div><div class="ruler">${Array.from({length:11},(_,i)=>`<small>${i*10}</small>`).join("")}</div>`,
    `10 cm が ${n}こで ${n*10} cm${n===10?" ＝ 1 m":""}`]],
  weight: [0,10,"100 g の おもりで 1 kg と つりあわせよう", n => [
    `<div class="balance"><div style="transform:rotate(${10-n}deg)"><b>${n} × 100 g</b><b>1 kg</b></div>▲</div>`,
    n===10 ? "つりあった！ 1000 g ＝ 1 kg" : `${n*100} g。あと ${1000-n*100} g だよ。`]],
  blocks: [1,5,"1だんに 4こ。だんを ふやそう", n => [blockWall(4,n),`4 × ${n} ＝ ${4*n}こ`]],
  money: [1,5,"500円で 100円の パンを かおう", n => [
    "🥐".repeat(n),`500円 − ${100*n}円 ＝ おつり ${500-100*n}円`]],
  divide: [0,4,"12この いちごを 3人で わけよう", n => [
    `<div class="plates">${("<div>"+("🍓".repeat(n)||"🍽️")+"</div>").repeat(3)}</div>`,
    n===4 ? "12 ÷ 3 ＝ 4。ひとり 4こずつ！" : `ひとり ${n}こずつ。あと ${12-n*3}こ。`]]
};

function renderLab(id) {
  const [min,max,title,draw] = labs[id];
  el.gameArea.innerHTML = `${classBack}<section class="lab">
    <h2>${title}</h2><div class="lab-art"></div><output></output>
    <input type="range" min="${min}" max="${max}" value="${min}" aria-label="${title}">
    <button type="button" class="primary-button" data-start-quiz>ミニチャレンジ</button>
  </section>`;
  const slider = el.gameArea.querySelector("input");
  function update() {
    const [art, line] = draw(Number(slider.value));
    el.gameArea.querySelector(".lab-art").innerHTML = art;
    el.gameArea.querySelector("output").textContent = line;
  }
  slider.oninput = update;
  update();
}
