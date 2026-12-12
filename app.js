"use strict";

const topics = window.LEARNING_TOPICS || [];
const storageKey = "unit-camp-progress-v2";

let progress = loadProgress();
let activeTopicId = topics[0] ? topics[0].id : "";
let mode = "quiz";
let currentQuestion = null;
let acceptingAnswer = true;
let selectedMatch = null;
let matchPairs = [];
let matchCards = [];
const round = { answered: progress.correctCount || 0, total: 10 };
let learnStep = { decimal: 1, fraction: 1, clock: 1 };

const el = {
  gameArea: document.querySelector("#gameArea"),
  streak: document.querySelector("#streak"),
  stars: document.querySelector("#stars"),
  mastered: document.querySelector("#mastered"),
  learnMode: document.querySelector("#learnMode"),
  quizMode: document.querySelector("#quizMode"),
  englishMode: document.querySelector("#englishMode"),
  dailyGame: document.querySelector("#dailyGame"),
  matchMode: document.querySelector("#matchMode"),
  visualMode: document.querySelector("#visualMode"),
  reviewMode: document.querySelector("#reviewMode"),
  bgmToggle: document.querySelector("#bgmToggle")
};

let audioContext = null;
let bgmTimer = null;
let bgmStep = 0;
let bgmEnabled = true;
let bgmAudio = null;
let bgmAudioEventsReady = false;
let lastTrackIndex = -1;
let bgmTracks = Array.isArray(window.BGM_TRACKS) ? [...window.BGM_TRACKS] : [];

function loadProgress() {
  const fallback = { stars: 0, streak: 0, mastered: {}, achieved: {}, wrong: [], daily: {} };
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || "{}");
    const merged = {
      ...fallback,
      ...stored,
      mastered: stored.mastered || fallback.mastered,
      achieved: stored.achieved || fallback.achieved,
      wrong: (stored.wrong || []).filter(k => skills.some(id => skillKey(id) === k)),
      daily: stored.daily || fallback.daily
    };
    syncAchievedProgress(merged);
    return merged;
  } catch {
    return fallback;
  }
}

function saveProgress() {
  progress.correctCount = round.answered;
  try { localStorage.setItem(storageKey, JSON.stringify(progress)); }
  catch { console.warn("このブラウザでは きろくを ほぞんできません。"); }
}

async function loadLocalBgmTracks() {
  try {
    const response = await fetch("./assets/audio/bgm/local-tracks.json", { cache: "no-store" });
    if (!response.ok) return;
    const tracks = await response.json();
    if (Array.isArray(tracks)) {
      bgmTracks = [...new Set([...bgmTracks, ...tracks.filter((track) => typeof track === "string")])];
    }
  } catch {
    // Local-only music manifests are optional.
  }
}

function playTone(frequency, startTime, duration, gainValue) {
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, startTime);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(gainValue, startTime + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  oscillator.connect(gain).connect(audioContext.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.03);
}

function playBgmStep() {
  if (!audioContext || !bgmEnabled) return;
  const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46];
  const bass = [261.63, 329.63, 392, 329.63];
  const now = audioContext.currentTime;
  playTone(melody[bgmStep % melody.length], now, 0.24, 0.045);
  if (bgmStep % 2 === 0) playTone(bass[Math.floor(bgmStep / 2) % bass.length], now, 0.34, 0.028);
  bgmStep += 1;
}

function pickBgmTrack() {
  if (!bgmTracks.length) return "";
  if (bgmTracks.length === 1) {
    lastTrackIndex = 0;
    return bgmTracks[0];
  }

  let nextIndex = Math.floor(Math.random() * bgmTracks.length);
  while (nextIndex === lastTrackIndex) {
    nextIndex = Math.floor(Math.random() * bgmTracks.length);
  }
  lastTrackIndex = nextIndex;
  return bgmTracks[nextIndex];
}

function playRandomBgmTrack() {
  if (!bgmEnabled || !bgmTracks.length) return;
  const src = pickBgmTrack();
  if (!src) return;

  bgmAudio = bgmAudio || new Audio();
  if (!bgmAudioEventsReady) {
    bgmAudio.addEventListener("ended", playRandomBgmTrack);
    bgmAudioEventsReady = true;
  }
  bgmAudio.src = src;
  bgmAudio.volume = 0.38;
  bgmAudio.loop = false;
  bgmAudio.play().catch(() => {});
}

function setBgmButtonState() {
  el.bgmToggle.setAttribute("aria-pressed", String(bgmEnabled));
  el.bgmToggle.setAttribute("aria-label", bgmEnabled ? "BGMを止める" : "BGMを流す");
  el.bgmToggle.title = bgmEnabled ? "BGMを止める" : "BGMを流す";
  el.bgmToggle.innerHTML = `
    <span class="bgm-icon" aria-hidden="true">♪</span>
    <span class="bgm-copy">BGM ${bgmEnabled ? "オン" : "オフ"}</span>
  `;
}

function startBgm() {
  bgmEnabled = true;

  if (bgmTracks.length) {
    playRandomBgmTrack();
    setBgmButtonState();
    return;
  }

  if (bgmEnabled) {
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    if (!AudioEngine) {
      bgmEnabled = false;
      el.bgmToggle.innerHTML = "<span class=\"bgm-icon\" aria-hidden=\"true\">♪</span><span class=\"bgm-copy\">BGM なし</span>";
      el.bgmToggle.disabled = true;
      return;
    }
    audioContext = audioContext || new AudioEngine();
    audioContext.resume();
    playBgmStep();
    if (!bgmTimer) bgmTimer = window.setInterval(playBgmStep, 360);
  }
  setBgmButtonState();
}

function stopBgm() {
  bgmEnabled = false;
  if (bgmAudio) {
    bgmAudio.pause();
    bgmAudio.currentTime = 0;
  }
  window.clearInterval(bgmTimer);
  bgmTimer = null;
  setBgmButtonState();
}

function toggleBgm() {
  if (bgmEnabled) stopBgm();
  else startBgm();
}

function resumeBgmAfterGesture() {
  if (bgmEnabled && bgmTracks.length && bgmAudio && bgmAudio.paused) {
    bgmAudio.play().catch(() => {});
    return;
  }
  if (!bgmEnabled || !audioContext || audioContext.state !== "suspended") return;
  audioContext.resume();
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderUnitText(value) {
  return escapeHtml(value)
    .replace(/時間/g, "<ruby>時間<rt>じかん</rt></ruby>")
    .replace(/午前/g, "<ruby>午前<rt>ごぜん</rt></ruby>")
    .replace(/午後/g, "<ruby>午後<rt>ごご</rt></ruby>")
    .replace(/短い/g, "<ruby>短<rt>みじか</rt></ruby>い")
    .replace(/秒/g, "<ruby>秒<rt>びょう</rt></ruby>");
}

function todayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function todayDailyProgress() {
  const key = todayKey();
  progress.daily = progress.daily || {};
  progress.daily[key] = progress.daily[key] || {};
  return progress.daily[key];
}

function topicTitle(topic) {
  return topic.nameHtml || escapeHtml(topic.name);
}

function topicById(id) {
  return topics.find((topic) => topic.id === id) || topics[0];
}

function factKey(topicId, fact) {
  return `${topicId}:${fact[0]}=${fact[1]}`;
}

function syncAchievedProgress(progressState = progress) {
  progressState.achieved = progressState.achieved || {};
  topics.forEach((topic) => {
    topic.facts.forEach((fact) => {
      const key = factKey(topic.id, fact);
      if ((progressState.mastered[key] || 0) >= 3) progressState.achieved[key] = true;
    });
  });
}

function shuffle(items) {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(0,i);
    [result[i],result[j]] = [result[j],result[i]];
  }
  return result;
}

function flatMapItems(items, mapper) {
  return items.reduce((result, item) => result.concat(mapper(item)), []);
}

function topicMasteredCount(topic) {
  return topic.facts.filter((fact) => {
    const key = factKey(topic.id, fact);
    return progress.achieved[key] || (progress.mastered[key] || 0) >= 3;
  }).length;
}

function renderShell() {
  updateGameButton();
  if (!topics.length) {
    el.gameArea.innerHTML = "<div class=\"empty-state\"><div>題材データがありません。</div></div>";
    return;
  }

  el.streak.textContent = progress.streak;
  el.stars.textContent = progress.stars;
  el.mastered.textContent = Object.keys(progress.achieved).length;
  const reviewCount = progress.wrong.length;
  el.reviewMode.innerHTML = `ふくしゅう${reviewCount ? `<span class="review-count">${reviewCount}</span>` : ""}`;
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function clockLabel(hour, minute, second = null, period = "") {
  const seconds = second === null ? "" : `${second}秒`;
  return `${period}${hour}時${minute}分${seconds}`;
}

function clockFaceSvg(hour, minute, second = null, period = "") {
  const handPoint = (degrees, length) => {
    const radians = (degrees - 90) * Math.PI / 180;
    return { x: 150 + Math.cos(radians) * length, y: 150 + Math.sin(radians) * length };
  };
  const hourPoint = handPoint(((hour % 12) + minute / 60) * 30, 62);
  const minutePoint = handPoint((minute + (second || 0) / 60) * 6, 94);
  const secondPoint = second === null ? null : handPoint(second * 6, 104);
  const ticks = Array.from({ length: 60 }, (_, index) => {
    const outer = handPoint(index * 6, 126);
    const inner = handPoint(index * 6, index % 5 === 0 ? 114 : 120);
    return `<line x1="${inner.x.toFixed(1)}" y1="${inner.y.toFixed(1)}" x2="${outer.x.toFixed(1)}" y2="${outer.y.toFixed(1)}" class="${index % 5 === 0 ? "hour-tick" : "minute-tick"}"/>`;
  }).join("");
  const numbers = Array.from({ length: 12 }, (_, index) => {
    const point = handPoint((index + 1) * 30, 100);
    return `<text x="${point.x.toFixed(1)}" y="${(point.y + 7).toFixed(1)}">${index + 1}</text>`;
  }).join("");

  return `
    <div class="clock-visual" aria-label="${period}${hour}時${minute}分${second === null ? "" : `${second}秒`}の時計">
      ${period ? `<span class="clock-period">${period}</span>` : ""}
      <svg class="clock-face" viewBox="0 0 300 300" role="img">
        <circle class="clock-rim" cx="150" cy="150" r="139" />
        ${ticks}${numbers}
        <line class="clock-hand hour-hand" x1="150" y1="150" x2="${hourPoint.x}" y2="${hourPoint.y}" />
        <line class="clock-hand minute-hand" x1="150" y1="150" x2="${minutePoint.x}" y2="${minutePoint.y}" />
        ${secondPoint ? `<line class="clock-hand second-hand" x1="150" y1="150" x2="${secondPoint.x}" y2="${secondPoint.y}" />` : ""}
        <circle class="clock-pin" cx="150" cy="150" r="8" />
      </svg>
    </div>
  `;
}

function makeClockChoices(answer, formatter, values) {
  const choices = [answer];
  values.forEach((value) => {
    const label = formatter(value);
    if (!choices.includes(label)) choices.push(label);
  });
  return shuffle(choices.slice(0, 4));
}

function normalizeClock(hour, minute) {
  const total = ((hour * 60 + minute) % 1440 + 1440) % 1440;
  const hour24 = Math.floor(total / 60);
  const displayHour = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return { hour: displayHour, hour24, displayHour, minute: total % 60 };
}

function makeClockQuestion(topic, availableFacts) {
  const fact = availableFacts[Math.floor(Math.random() * availableFacts.length)];
  const kind = topic.facts.indexOf(fact);
  const hour = kind === 3 || kind === 5 ? randomInt(1, 11) : randomInt(1, 12);
  const nextHour = hour === 12 ? 1 : hour + 1;
  const minute = kind === 0 ? [0, 15, 30, 45][randomInt(0, 3)] : randomInt(0, 59);
  const clockOffsetMode = randomInt(0, 3);
  let second = null;
  let period = "";
  let prompt = "この とけいは なんじ なんぷん？";
  let answer = clockLabel(hour, minute);
  let formula = answer;
  let hint = "短いはりで時、長いはりで分を見ます。数字のあいだの小さい線は 1 分ずつです。";
  let choices = makeClockChoices(answer, (value) => clockLabel(value.hour, value.minute), [
    { hour: nextHour, minute },
    normalizeClock(hour, minute + 1),
    normalizeClock(hour, minute - 1),
    normalizeClock(hour, minute + 5),
    normalizeClock(hour, minute - 5)
  ]);

  if (kind === 0 && minute > 0) {
    const remaining = 60 - minute;
    prompt = "次の時こくまで、あとなんぷん？";
    answer = `${remaining}分`;
    formula = `60 - ${minute} = ${remaining}分`;
    hint = "長いはりが 12 まで行くと、次の時こくです。いまの分を 60 からひきます。";
    choices = makeClockChoices(answer, (value) => `${value}分`, [
      remaining + 5,
      remaining - 5,
      remaining + 10,
      remaining - 10,
      minute,
      minute + 5,
      minute - 5,
      60 - ((minute + 5) % 60)
    ].filter((value) => value > 0 && value < 60));
  } else if (kind === 1 && clockOffsetMode === 0) {
    const addMinutes = [10, 15, 20, 25, 30, 35, 40, 45][randomInt(0, 7)];
    const end = normalizeClock(hour, minute + addMinutes);
    prompt = `この時こくの ${addMinutes}分後は？`;
    answer = clockLabel(end.displayHour, end.minute);
    formula = `${clockLabel(hour, minute)} + ${addMinutes}分 = ${answer}`;
    hint = "分をたして、60分をこえたら時を 1 つすすめます。";
    choices = makeClockChoices(answer, (value) => clockLabel(value.displayHour, value.minute), [
      normalizeClock(hour, minute + addMinutes - 5),
      normalizeClock(hour, minute + addMinutes + 5),
      normalizeClock(hour, minute + addMinutes + 10),
      normalizeClock(hour, minute - addMinutes)
    ]);
  } else if (kind === 1 && clockOffsetMode === 1) {
    const addHours = randomInt(1, 3);
    const addMinutes = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55][randomInt(0, 10)];
    const totalAddMinutes = addHours * 60 + addMinutes;
    const end = normalizeClock(hour, minute + totalAddMinutes);
    prompt = `この時こくの ${addHours}時間${addMinutes}分後は？`;
    answer = clockLabel(end.displayHour, end.minute);
    formula = `${clockLabel(hour, minute)} + ${addHours}時間${addMinutes}分 = ${answer}`;
    hint = "先に時間をすすめて、それから分をたします。60分をこえたら、さらに時を 1 つすすめます。";
    choices = makeClockChoices(answer, (value) => clockLabel(value.displayHour, value.minute), [
      normalizeClock(hour, minute + totalAddMinutes - 5),
      normalizeClock(hour, minute + totalAddMinutes + 5),
      normalizeClock(hour, minute + totalAddMinutes - 60),
      normalizeClock(hour, minute + totalAddMinutes + 60),
      normalizeClock(hour, minute + addMinutes)
    ]);
  } else if (kind === 1 && clockOffsetMode === 2) {
    const subtractMinutes = [10, 15, 20, 25, 30][randomInt(0, 4)];
    const start = normalizeClock(hour, minute + subtractMinutes + 5);
    const end = normalizeClock(start.displayHour, start.minute - subtractMinutes);
    prompt = `この時こくの ${subtractMinutes}分前は？`;
    answer = clockLabel(end.displayHour, end.minute);
    formula = `${clockLabel(start.displayHour, start.minute)} - ${subtractMinutes}分 = ${answer}`;
    hint = "分をひいて、足りないときは時を 1 つもどして 60 分から考えます。";
    choices = makeClockChoices(answer, (value) => clockLabel(value.displayHour, value.minute), [
      normalizeClock(start.displayHour, start.minute - subtractMinutes + 5),
      normalizeClock(start.displayHour, start.minute - subtractMinutes - 5),
      normalizeClock(start.displayHour, start.minute + subtractMinutes),
      normalizeClock(start.displayHour + 1, start.minute - subtractMinutes)
    ]);
    return {
      topic,
      fact,
      prompt,
      answer,
      choices,
      formula,
      hint,
      visual: clockFaceSvg(start.displayHour, start.minute),
      key: factKey(topic.id, fact)
    };
  } else if (kind === 1 && clockOffsetMode === 3) {
    const subtractHours = randomInt(1, 3);
    const subtractMinutes = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55][randomInt(0, 10)];
    const totalSubtractMinutes = subtractHours * 60 + subtractMinutes;
    const end = normalizeClock(hour, minute - totalSubtractMinutes);
    prompt = `この時こくの ${subtractHours}時間${subtractMinutes}分前は？`;
    answer = clockLabel(end.displayHour, end.minute);
    formula = `${clockLabel(hour, minute)} - ${subtractHours}時間${subtractMinutes}分 = ${answer}`;
    hint = "先に時間をもどして、それから分をひきます。分が足りないときは、時を 1 つもどして 60 分から考えます。";
    choices = makeClockChoices(answer, (value) => clockLabel(value.displayHour, value.minute), [
      normalizeClock(hour, minute - totalSubtractMinutes - 5),
      normalizeClock(hour, minute - totalSubtractMinutes + 5),
      normalizeClock(hour, minute - totalSubtractMinutes - 60),
      normalizeClock(hour, minute - totalSubtractMinutes + 60),
      normalizeClock(hour, minute - subtractMinutes)
    ]);
  } else if (kind === 2) {
    second = randomInt(0, 59);
    prompt = "この とけいは なんじ なんぷん なんびょう？";
    answer = clockLabel(hour, minute, second);
    formula = `短いはりは ${hour}時、長いはりは ${minute}分、赤いはりは ${second}秒`;
    hint = "赤いはりが秒です。数字のあいだの小さい線は 1 秒ずつです。";
    choices = makeClockChoices(answer, (value) => clockLabel(hour, value.minute, value.second), [
      { minute, second: (second + 1) % 60 },
      { minute, second: (second + 59) % 60 },
      { minute, second: (second + 5) % 60 },
      { minute: (minute + 5) % 60, second },
      { minute, second: (second + 50) % 60 }
    ]);
  } else if (kind === 3) {
    period = "午前";
    prompt = "午前の とけいです。なんじ なんぷん？";
    answer = clockLabel(hour, minute, null, period);
    formula = `午前なので ${answer}`;
    hint = "午前は、夜中からお昼までの時こくです。";
    choices = makeClockChoices(answer, (value) => clockLabel(value.hour, value.minute, null, value.period), [
      { hour, minute, period: "午後" },
      { hour: nextHour, minute, period },
      { hour, minute: (minute + 5) % 60, period }
    ]);
  } else if (kind === 4) {
    period = "午後";
    prompt = "午後の とけいです。なんじ なんぷん？";
    answer = clockLabel(hour, minute, null, period);
    formula = `午後なので ${answer}`;
    hint = "午後は、お昼の 12 時から夜までの時こくです。";
    choices = makeClockChoices(answer, (value) => clockLabel(value.hour, value.minute, null, value.period), [
      { hour, minute, period: "午前" },
      { hour: nextHour, minute, period },
      { hour, minute: (minute + 5) % 60, period }
    ]);
  } else if (kind === 5) {
    period = "午後";
    if (Math.random() > 0.45) {
      const hour24 = hour + 12;
      prompt = `${clockLabel(hour24, minute)} は、午前・午後でいうと？`;
      answer = clockLabel(hour, minute, null, period);
      formula = `${hour24} - 12 = ${hour} → ${answer}`;
      hint = "13時から23時は午後です。12 をひくと、午後の何時かがわかります。";
      choices = makeClockChoices(answer, (value) => clockLabel(value.hour, value.minute, null, value.period), [
        { hour, minute, period: "午前" },
        { hour: nextHour, minute, period },
        { hour, minute: (minute + 5) % 60, period },
        { hour: hour === 1 ? 12 : hour - 1, minute, period }
      ]);
    } else {
      prompt = "この午後の時こくを、24時間であらわすと？";
      answer = clockLabel(hour + 12, minute);
      formula = `${hour} + 12 = ${hour + 12} → ${answer}`;
      hint = "午後の時こくは、時に 12 をたします。分はそのままです。";
      choices = makeClockChoices(answer, (value) => clockLabel(value.hour, value.minute), [
        { hour, minute },
        { hour: hour + 11, minute },
        { hour: hour + 12, minute: (minute + 1) % 60 },
        { hour: hour + 12, minute: (minute + 5) % 60 }
      ]);
    }
  }

  return {
    topic,
    fact,
    prompt,
    answer,
    choices,
    formula,
    hint,
    visual: clockFaceSvg(hour, minute, second, period),
    key: factKey(topic.id, fact)
  };
}

function renderRoundProgress(topic) {
  const english = mode === "english";
  const mastered = english ? englishWords.filter(w => progress.mastered[w.key]).length
    : skills.filter(id => progress.achieved[skillKey(id)]).length;
  const totalFacts = english ? englishWords.length : skills.length;
  const topicPct = Math.round(mastered / totalFacts * 100);

  return `
    <div class="progress-stack" aria-label="練習の進みぐあい">
      <div class="progress-line">
        <span>ごほうびまで あと ${round.total-round.answered} もん</span>
        <strong>${round.answered}/${round.total}</strong>
      </div>
      <div class="steps" aria-hidden="true">${Array.from({length:round.total},(_,i)=>`<span class="${i<round.answered?"lit":""}">${i<round.answered?"★":""}</span>`).join("")}</div>
      <div class="progress-line quiet">
        <span>${english ? "えいごの コレクション" : "まいにちの わざ"}</span>
        <strong>${mastered}/${totalFacts} こ ${english ? "あつめたよ" : "<ruby>習得<rt>しゅうとく</rt></ruby>"}</strong>
      </div>
      <div class="meter small-meter"><span style="width:${topicPct}%; background:${topic ? topic.color : "#f2b84b"}"></span></div>
    </div>
  `;
}

function renderQuiz(reviewOnly = false) {
  if (mode === "english") return renderEnglish();
  currentQuestion = nextStory(reviewOnly, mode === "visual");
  acceptingAnswer = true;

  if (!currentQuestion) {
    el.gameArea.innerHTML = `
      <div class="empty-state">
        <div><ruby>復習<rt>ふくしゅう</rt></ruby>する<ruby>問題<rt>もんだい</rt></ruby>はありません。まいにちで<ruby>新<rt>あたら</rt></ruby>しい<ruby>問題<rt>もんだい</rt></ruby>にチャレンジしよう。</div>
      </div>
    `;
    return;
  }

  el.gameArea.innerHTML = `
    <div class="quiz-layout choice-only">
      <div class="question-panel">
        <div class="story-label">
          <span>おはなしもんだい</span><span>きょう ${todayDailyProgress().count || 0} もん せいかい</span>
        </div>
        ${currentQuestion.visual || ""}
        <div class="question-text">${renderUnitText(currentQuestion.prompt)}</div>

      </div>
      <div class="feedback-panel choice-panel">
        <div class="choices">
          ${currentQuestion.choices.map((choice,i) => `<button class="answer-button" data-answer="${escapeHtml(choice)}" type="button"><span aria-hidden="true">${i+1}</span>${renderUnitText(choice)}</button>`).join("")}
        </div>
      </div>
      ${renderRoundProgress(null)}
    </div>
  `;
}

function renderLearnMode() {
  const topic = topicById(activeTopicId);
  if (topic.id === "decimal") {
    renderDecimalLesson(topic);
    return;
  }
  if (topic.id === "fraction") {
    renderFractionLesson(topic);
    return;
  }
  if (topic.id === "clock") {
    renderClockLesson(topic);
    return;
  }
  activeTopicId = "decimal";
  renderShell();
  renderDecimalLesson(topicById("decimal"));
}

function openLearnTopic(topicId) {
  activeTopicId = topicId;
  learnStep[topicId] = learnStep[topicId] || 1;
  renderShell();
  mode = "learn";
  el.learnMode.classList.add("active");
  el.quizMode.classList.remove("active");
  el.matchMode.classList.remove("active");
  el.visualMode.classList.remove("active");

  el.reviewMode.classList.remove("active");
  if (topicId === "fraction") renderFractionLesson(topicById("fraction"));
  else if (topicId === "clock") renderClockLesson(topicById("clock"));
  else renderDecimalLesson(topicById("decimal"));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

window.openLearnTopic = openLearnTopic;

function renderDecimalLesson(topic) {
  const step = learnStep.decimal;
  const stepHtml = {
    1: `
      <h2><ruby>小数<rt>しょうすう</rt></ruby>は「1より<ruby>小<rt>ちい</rt></ruby>さい<ruby>数<rt>かず</rt></ruby>」もかける</h2>
      <p>下のめもりをクリックして、0.1 が何こあるか見てみよう。</p>
      <div class="decimal-strip" aria-label="0.1 のめもり">
        ${Array.from({ length: 10 }, (_, index) => `<button data-decimal-part="${index + 1}" type="button"></button>`).join("")}
      </div>
      <div class="learn-result" id="learnResult">
        <strong>0.0</strong>
        <span>まだ色がついていません。</span>
      </div>
      <div class="learn-actions">
        <button class="ghost-button" data-decimal-demo="5" type="button">0.5を<ruby>見<rt>み</rt></ruby>る</button>
        <button class="primary-button" data-learn-next type="button"><ruby>次<rt>つぎ</rt></ruby>へ</button>
      </div>
    `,
    2: `
      <h2>0.1 が 10 こで 1</h2>
      <p>0.1 を 10 こ集めると、ぴったり 1 になります。</p>
      <div class="decimal-strip" aria-label="0.1 が 10 こ">
        ${Array.from({ length: 10 }, (_, index) => `<button class="filled" data-decimal-part="${index + 1}" type="button"></button>`).join("")}
      </div>
      <div class="learn-result">
        <strong>1.0</strong>
        <span>0.1 が 10 こで 1。小数は 1 の中を細かく見るための数です。</span>
      </div>
      <div class="learn-actions">
        <button class="ghost-button" data-learn-prev type="button"><ruby>前<rt>まえ</rt></ruby>へ</button>
        <button class="primary-button" data-learn-next type="button"><ruby>次<rt>つぎ</rt></ruby>へ</button>
      </div>
    `,
    3: `
      <h2>0.5 は<ruby>半分<rt>はんぶん</rt></ruby></h2>
      <p>1 の半分は 0.5。分数で書くと 1/2 と同じ大きさです。</p>
      <div class="decimal-compare" aria-label="0.5 と半分">
        <span></span><span></span>
      </div>
      <div class="learn-result">
        <strong>0.5 = 1/2</strong>
        <span>小数と分数は、同じ大きさをちがう書き方で表せます。</span>
      </div>
      <div class="learn-actions">
        <button class="ghost-button" data-learn-prev type="button"><ruby>前<rt>まえ</rt></ruby>へ</button>
        <button class="primary-button" data-learn-next type="button"><ruby>次<rt>つぎ</rt></ruby>へ</button>
      </div>
    `,
    4: `
      <h2><ruby>分数<rt>ぶんすう</rt></ruby>を<ruby>小数<rt>しょうすう</rt></ruby>にする</h2>
      <p>下の分数を選んでね。分母が 10 なら、1 こぶんは 0.1。上の数だけ 0.1 を集めます。</p>
      <div class="learn-choice-row" aria-label="10分のいくつか">
        <button class="ghost-button" data-decimal-convert="1" type="button">1/10</button>
        <button class="ghost-button" data-decimal-convert="3" type="button">3/10</button>
        <button class="ghost-button" data-decimal-convert="5" type="button">5/10</button>
        <button class="ghost-button" data-decimal-convert="7" type="button">7/10</button>
      </div>
      <div class="decimal-strip decimal-convert-strip" aria-label="10こにわけた1">
        ${Array.from({ length: 10 }, (_, index) => `<button class="${index < 3 ? "filled" : ""}" data-decimal-convert-part="${index + 1}" type="button"></button>`).join("")}
      </div>
      <div class="learn-result" id="learnResult">
        <strong>3/10 = 0.3</strong>
        <span>1 こぶんは 0.1。3 こで 0.1 × 3 = 0.3 です。</span>
      </div>
      <div class="learn-actions">
        <button class="ghost-button" data-learn-prev type="button"><ruby>前<rt>まえ</rt></ruby>へ</button>
        <button class="primary-button" data-start-quiz type="button"><ruby>問題<rt>もんだい</rt></ruby>へ</button>
      </div>
    `
  };
  el.gameArea.innerHTML = `
    <div class="learn-layout">
      <section class="learn-panel">
        <div class="topic-label" style="background:${topic.color}22;color:${topic.color}">${topicTitle(topic)}</div>
        <div class="lesson-switch">
          <button class="daily-choice active" data-learn-topic="decimal" type="button" onclick="openLearnTopic('decimal')">小数</button>
          <button class="daily-choice" data-learn-topic="fraction" type="button" onclick="openLearnTopic('fraction')">分数</button>
          <button class="daily-choice" data-learn-topic="clock" type="button" onclick="openLearnTopic('clock')">とけい</button>
        </div>
        <div class="lesson-progress"><span style="width:${Math.round((step / 4) * 100)}%"></span></div>
        ${stepHtml[step]}
      </section>
    </div>
  `;
}

function renderFractionLesson(topic) {
  const step = learnStep.fraction;
  const stepHtml = {
    1: `
      <h2><ruby>分数<rt>ぶんすう</rt></ruby>は「同じ大きさにわけた<ruby>数<rt>かず</rt></ruby>」</h2>
      <p>下の形をクリックして、何こぶん色がついたか見てみよう。</p>
      <div class="fraction-board" aria-label="分数の形">
        ${Array.from({ length: 4 }, (_, index) => `<button data-fraction-part="${index + 1}" type="button"></button>`).join("")}
      </div>
      <div class="learn-result" id="learnResult">
        <strong>0/4</strong>
        <span>4 こにわけたうち、まだ 0 こぶんです。</span>
      </div>
      <div class="learn-actions">
        <button class="ghost-button" data-fraction-demo="2" type="button">半分を<ruby>見<rt>み</rt></ruby>る</button>
        <button class="primary-button" data-learn-next type="button"><ruby>次<rt>つぎ</rt></ruby>へ</button>
      </div>
    `,
    2: `
      <h2><ruby>下<rt>した</rt></ruby>の<ruby>数<rt>かず</rt></ruby>は「いくつにわけたか」</h2>
      <p>1/4 の 4 は、同じ大きさに 4 こにわけたという意味です。</p>
      <div class="fraction-board quarter-demo" aria-label="4 こにわける">
        ${Array.from({ length: 4 }, (_, index) => `<button class="${index === 0 ? "filled" : ""}" type="button"></button>`).join("")}
      </div>
      <div class="learn-result">
        <strong>1/4</strong>
        <span>4 こにわけたうちの 1 こぶんです。</span>
      </div>
      <div class="learn-actions">
        <button class="ghost-button" data-learn-prev type="button"><ruby>前<rt>まえ</rt></ruby>へ</button>
        <button class="primary-button" data-learn-next type="button"><ruby>次<rt>つぎ</rt></ruby>へ</button>
      </div>
    `,
    3: `
      <h2>2/4 は 1/2 と同じ</h2>
      <p>4 こにわけた 2 こぶんは、ちょうど半分です。</p>
      <div class="fraction-board" aria-label="2/4 は半分">
        ${Array.from({ length: 4 }, (_, index) => `<button class="${index < 2 ? "filled" : ""}" type="button"></button>`).join("")}
      </div>
      <div class="learn-result">
        <strong>2/4 = 1/2</strong>
        <span>同じ大きさなら、ちがう分数で書くこともあります。</span>
      </div>
      <div class="learn-actions">
        <button class="ghost-button" data-learn-prev type="button"><ruby>前<rt>まえ</rt></ruby>へ</button>
        <button class="primary-button" data-start-quiz type="button"><ruby>問題<rt>もんだい</rt></ruby>へ</button>
      </div>
    `
  };
  el.gameArea.innerHTML = `
    <div class="learn-layout">
      <section class="learn-panel">
        <div class="topic-label" style="background:${topic.color}22;color:${topic.color}">${topicTitle(topic)}</div>
        <div class="lesson-switch">
          <button class="daily-choice" data-learn-topic="decimal" type="button" onclick="openLearnTopic('decimal')">小数</button>
          <button class="daily-choice active" data-learn-topic="fraction" type="button" onclick="openLearnTopic('fraction')">分数</button>
          <button class="daily-choice" data-learn-topic="clock" type="button" onclick="openLearnTopic('clock')">とけい</button>
        </div>
        <div class="lesson-progress"><span style="width:${Math.round((step / 3) * 100)}%"></span></div>
        ${stepHtml[step]}
      </section>
    </div>
  `;
}

function renderClockLesson(topic) {
  const step = learnStep.clock;
  const stepHtml = {
    1: `
      <h2>2 つの はりで「時」と「分」を見る</h2>
      <p><strong>短いはり</strong>は「時」、<strong>長いはり</strong>は「分」をおしえます。</p>
      ${clockFaceSvg(3, 0)}
      <div class="learn-result">
        <strong>3時00分</strong>
        <span>短いはりは 3、長いはりは 12 をさしています。</span>
      </div>
      <div class="learn-actions">
        <button class="primary-button" data-learn-next type="button"><ruby>次<rt>つぎ</rt></ruby>へ</button>
      </div>
    `,
    2: `
      <h2>長いはりは「5ずつ」数える</h2>
      <p>長いはりが 1 なら 5分、2 なら 10分、4 なら 20分です。</p>
      ${clockFaceSvg(3, 20)}
      <div class="clock-count-row" aria-label="5分ずつ数える"><span>5</span><span>10</span><span>15</span><span>20</span></div>
      <div class="learn-result">
        <strong>3時20分</strong>
        <span>長いはりが 4。5 × 4 = 20分です。</span>
      </div>
      <div class="learn-actions">
        <button class="ghost-button" data-learn-prev type="button"><ruby>前<rt>まえ</rt></ruby>へ</button>
        <button class="primary-button" data-learn-next type="button"><ruby>次<rt>つぎ</rt></ruby>へ</button>
      </div>
    `,
    3: `
      <h2>赤いはりは「秒」</h2>
      <p>赤いはりが 1 まわりすると 60秒。数字を 1 つすすむと 5秒です。</p>
      ${clockFaceSvg(8, 15, 30)}
      <div class="learn-result">
        <strong>8時15分30秒</strong>
        <span>赤いはりが 6 なので、5 × 6 = 30秒です。</span>
      </div>
      <div class="learn-actions">
        <button class="ghost-button" data-learn-prev type="button"><ruby>前<rt>まえ</rt></ruby>へ</button>
        <button class="primary-button" data-learn-next type="button"><ruby>次<rt>つぎ</rt></ruby>へ</button>
      </div>
    `,
    4: `
      <h2>午後は「12をたす」</h2>
      <p>午後3時を 24時間であらわすときは、3 に 12 をたします。分はそのままです。</p>
      ${clockFaceSvg(3, 20, null, "午後")}
      <div class="learn-result clock-calculation">
        <strong>3 + 12 = 15</strong>
        <span>午後3時20分 = 15時20分</span>
      </div>
      <div class="learn-actions">
        <button class="ghost-button" data-learn-prev type="button"><ruby>前<rt>まえ</rt></ruby>へ</button>
        <button class="primary-button" data-start-quiz type="button"><ruby>問題<rt>もんだい</rt></ruby>へ</button>
      </div>
    `
  };

  el.gameArea.innerHTML = `
    <div class="learn-layout">
      <section class="learn-panel clock-lesson">
        <div class="topic-label" style="background:${topic.color}22;color:${topic.color}">${topicTitle(topic)}</div>
        <div class="lesson-switch">
          <button class="daily-choice" data-learn-topic="decimal" type="button" onclick="openLearnTopic('decimal')">小数</button>
          <button class="daily-choice" data-learn-topic="fraction" type="button" onclick="openLearnTopic('fraction')">分数</button>
          <button class="daily-choice active" data-learn-topic="clock" type="button" onclick="openLearnTopic('clock')">とけい</button>
        </div>
        <div class="lesson-progress"><span style="width:${Math.round((step / 4) * 100)}%"></span></div>
        ${stepHtml[step]}
      </section>
    </div>
  `;
}

function updateDecimalLesson(count) {
  const buttons = el.gameArea.querySelectorAll("[data-decimal-part]");
  buttons.forEach((button, index) => button.classList.toggle("filled", index < count));
  const result = el.gameArea.querySelector("#learnResult");
  const value = (count / 10).toFixed(1);
  if (result) {
    result.innerHTML = `
      <strong>${value}</strong>
      <span>0.1 が ${count} こぶん。10 こで 1 になります。</span>
    `;
  }
}

function updateDecimalConversion(count) {
  const buttons = el.gameArea.querySelectorAll("[data-decimal-convert-part]");
  buttons.forEach((button, index) => button.classList.toggle("filled", index < count));
  const result = el.gameArea.querySelector("#learnResult");
  const value = (count / 10).toFixed(1);
  if (result) {
    result.innerHTML = `
      <strong>${count}/10 = ${value}</strong>
      <span>1 こぶんは 0.1。${count} こで 0.1 × ${count} = ${value} です。</span>
    `;
  }
}

function updateFractionLesson(count) {
  const buttons = el.gameArea.querySelectorAll("[data-fraction-part]");
  buttons.forEach((button, index) => button.classList.toggle("filled", index < count));
  const result = el.gameArea.querySelector("#learnResult");
  const label = count === 2 ? "2/4 = 1/2" : `${count}/4`;
  if (result) {
    result.innerHTML = `
      <strong>${label}</strong>
      <span>4 こにわけたうち、${count} こぶんに色がつきました。</span>
    `;
  }
}

function renderVisualQuiz() {
  renderQuiz();
}

function normalizeAnswer(value) {
  return String(value)
    .replace(/\s+/g, "")
    .replace(/平方/g, "²")
    .replace(/へいほう/g, "²")
    .replace(/立方/g, "³")
    .replace(/りっぽう/g, "³")
    .toLowerCase();
}

function answerQuestion(value) {
  if (!currentQuestion || !acceptingAnswer) return;
  acceptingAnswer = false;

  const isCorrect = normalizeAnswer(value) === normalizeAnswer(currentQuestion.answer);
  const buttons = document.querySelectorAll(".answer-button");
  buttons.forEach((button) => {
    if (button.dataset.answer === currentQuestion.answer) button.classList.add("correct");
    if (button.dataset.answer === value && !isCorrect) button.classList.add("wrong");
    button.disabled = true;
  });

  const day = todayDailyProgress();
  if (mode === "english") {
    progress.enDeck.shift();
    speakEnglish(currentQuestion.formula);
  }
  if (mode === "quiz" && day.deck) day.deck.shift();
  if (mode === "review" && !isCorrect) {
    progress.wrong = progress.wrong.filter(k => k !== currentQuestion.key);
    progress.wrong.push(currentQuestion.key);
  }
  if (isCorrect) {
    day.count = (day.count || 0) + 1;
    progress.wrong = progress.wrong.filter(k => k !== currentQuestion.key);
    round.answered = Math.min(round.total, round.answered + 1);
    progress.streak += 1;
    progress.stars += 1;
    progress.mastered[currentQuestion.key] = (progress.mastered[currentQuestion.key] || 0) + 1;
    if ((progress.mastered[currentQuestion.key] || 0) >= 3) {
      progress.achieved[currentQuestion.key] = true;
    }
  } else {
    progress.streak = 0;
    if (currentQuestion.key.startsWith("story:") && !progress.wrong.includes(currentQuestion.key)) {
      progress.wrong.push(currentQuestion.key);
    }
  }

  saveProgress();
  if (isCorrect) document.dispatchEvent(new Event("study-correct"));
  renderShell();
  refreshVisibleRoundProgress();
  showAnswerDialog(isCorrect, value);
}

function refreshVisibleRoundProgress() {
  if (!currentQuestion) return;
  const progressStack = el.gameArea.querySelector(".progress-stack");
  if (progressStack) progressStack.outerHTML = renderRoundProgress(null);
}

function uniqueMatchFacts(topic) {
  const usedCardText = new Set();
  const facts = [];

  shuffle(topic.facts).forEach((fact) => {
    const left = normalizeAnswer(fact[0]);
    const right = normalizeAnswer(fact[1]);
    if (usedCardText.has(left) || usedCardText.has(right)) return;
    usedCardText.add(left);
    usedCardText.add(right);
    facts.push(fact);
  });

  return facts;
}

function renderAnswerProgress(isCorrect) {
  const pct = Math.round((round.answered / round.total) * 100);
  const status = isCorrect
    ? "スターが 1 こ ふえたよ"
    : "ゆっくり かんがえてみよう";

  return `
    <div class="answer-progress ${isCorrect ? "is-correct" : "is-wrong"}" aria-label="今日の進み具合">
      <div class="progress-celebration">
        <span class="progress-star" aria-hidden="true">★</span>
        <div>
          <strong>${round.answered}/${round.total}</strong>
          <span>${status}</span>
        </div>
      </div>
      <div class="answer-progress-track">
        <span style="width:${pct}%"></span>
      </div>
      <div class="progress-mini-stats">
        <span>スター ${progress.stars}</span>
        <span>れんぞく ${progress.streak}</span>
      </div>
    </div>
  `;
}

function celebrationMascot() {
  return `
    <div class="celebration-mascot" aria-hidden="true">
      <span class="mascot-ear left"></span>
      <span class="mascot-ear right"></span>
      <span class="mascot-face">
        <span class="mascot-eye left"></span>
        <span class="mascot-eye right"></span>
        <span class="mascot-mouth"></span>
      </span>
      <span class="mascot-arm left"></span>
      <span class="mascot-arm right"></span>
    </div>
  `;
}

function showAnswerDialog(isCorrect, selectedAnswer) {
  const complete = round.answered >= round.total;
  const title = isCorrect
    ? "<ruby>正解<rt>せいかい</rt></ruby>！"
    : "ここで<ruby>確認<rt>かくにん</rt></ruby>しよう";
  const lead = mode === "english" ? englishFeedback(isCorrect, selectedAnswer) : isCorrect
    ? "よくできました。どうしてそうなるかも見ておこう。"
    : `えらんだ答えは ${renderUnitText(selectedAnswer)}。正しい答えは ${renderUnitText(currentQuestion.answer)} です。`;
  const completeText = complete
    ? `
      <div class="round-complete celebration-card">
        <div class="finish-sparkles" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
        ${celebrationMascot()}
        <strong>10問チャレンジ達成！</strong>
        <span>よくがんばったね！ 10分あそべるよ。</span>
      </div>
    `
    : "";

  const dialog = document.createElement("div");
  dialog.className = "answer-dialog-backdrop";
  dialog.innerHTML = `
    <section class="answer-dialog ${isCorrect ? "is-correct" : "is-wrong"}" role="dialog" aria-modal="true" aria-label="答えの説明">
      <div class="dialog-badge">${isCorrect ? "OK" : "CHECK"}</div>
      <h3>${title}</h3>
      <p class="dialog-lead">${lead}</p>
      ${renderAnswerProgress(isCorrect)}
      <div class="reason-box">
        <small>${mode === "english" ? "まねして いってみよう！" : "正しい考え方"}</small>
        <strong>${renderUnitText(currentQuestion.formula)}</strong>
        <span>${renderUnitText(currentQuestion.hint)}</span>
        ${mode === "english" ? listenButton(currentQuestion.formula) : ""}
      </div>
      ${completeText}
      ${complete
        ? `<button class="primary-button reward-start" data-play-reward type="button">10分 あそぶ</button>`
        : `<button class="primary-button next-question" type="button"><ruby>次<rt>つぎ</rt></ruby>へ</button>`}
    </section>
  `;
  document.body.appendChild(dialog);
  dialog.querySelector(".next-question, [data-play-reward]").focus();
}

const playDuration = 10 * 60 * 1000;
const dailyGameKey = storageKey + "-free-game";
let freeGame = {};

function dailyDeadline() {
  // Read on entry too, so another tab cannot restart today's free session.
  try {
    freeGame = JSON.parse(localStorage.getItem(dailyGameKey) || "{}") || {};
  } catch { /* Keep the in-memory session when storage is blocked. */ }
  return freeGame.day === todayKey() ? freeGame.until : 0;
}

function updateGameButton() {
  if (mode === "reward" && document.querySelector(".islands")) return;
  const until = dailyDeadline();
  const seconds = Math.ceil((until - Date.now()) / 1000);
  el.dailyGame.disabled = !!until && seconds <= 0;
  const title = !until ? "ゲーム 10分" : seconds > 0
    ? `ゲーム ${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,"0")}`
    : `ゲーム あと${round.total-round.answered}もん`;
  if (el.dailyGame.textContent !== title) el.dailyGame.textContent = title;
}

function startRewardGame(daily = false) {
  if (mode === "reward") return;
  if (daily) {
    let until = dailyDeadline();
    if (until && until <= Date.now()) return updateGameButton();
    if (!until) {
      until = Date.now() + playDuration;
      freeGame = {day: todayKey(), until};
      try { localStorage.setItem(dailyGameKey, JSON.stringify(freeGame)); }
      catch { /* The current page still enforces the timer. */ }
    }
    progress.playUntil = until;
  } else if (round.answered === round.total) {
    progress.playUntil = Date.now() + playDuration;
    round.answered = 0;
  } else if (!(progress.playUntil > Date.now())) return;
  const dialog = document.querySelector(".answer-dialog-backdrop");
  if (dialog) dialog.remove();
  saveProgress();
  stopEnglishVoice();
  mode = "reward";
  acceptingAnswer = false;
  playArcade(progress.playUntil, () => {
    delete progress.playUntil;
    saveProgress();
    renderShell();
    setMode("quiz");
    el.gameArea.scrollIntoView({block:"center"});
  });
}

function closeAnswerDialog() {
  const dialog = document.querySelector(".answer-dialog-backdrop");
  if (dialog) dialog.remove();
  if (mode === "visual") renderVisualQuiz();
  else renderQuiz(mode === "review");
}

function renderMatch() {
  const pool = shuffle(topics.filter(t => ["length","weight","time","capacity"].includes(t.id)));
  matchPairs = pool.map(topic => {
    const fact = shuffle(topic.facts.filter(f => !/mg|kL/.test(f.join(" "))))[0];
    return {id: topic.id, left: fact[0], right: fact[1], hint: fact[2],
      key: factKey(topic.id, fact), matched: false};
  });
  matchCards = shuffle(flatMapItems(matchPairs, (pair) => [
    { id: `${pair.id}-left`, pairId: pair.id, text: pair.left },
    { id: `${pair.id}-right`, pairId: pair.id, text: pair.right }
  ]));
  selectedMatch = null;
  renderMatchBoard();
}

function renderMatchBoard(message = "<ruby>同<rt>おな</rt></ruby>じ<ruby>意味<rt>いみ</rt></ruby>のカードをペアにしよう。") {
  el.gameArea.innerHTML = `
    <div class="match-layout">
      <div class="feedback-panel">
        <div class="big-result">${message}</div>
      </div>
      <div class="match-grid">
        ${matchCards.map((card) => {
          const pair = matchPairs.find((item) => item.id === card.pairId);
          const matched = pair && pair.matched;
          return `
          <button class="match-card${matched ? " matched" : ""}" data-card="${escapeHtml(card.id)}" data-pair="${escapeHtml(card.pairId)}" type="button" ${matched ? "disabled" : ""}>
            ${renderUnitText(card.text)}
          </button>
        `;
        }).join("")}
      </div>
    </div>
  `;
}

function handleMatch(card) {
  if (!card || card.classList.contains("matched")) return;
  if (!selectedMatch) {
    selectedMatch = card;
    card.classList.add("selected");
    return;
  }

  if (selectedMatch.dataset.card === card.dataset.card) return;

  const isPair = selectedMatch.dataset.pair === card.dataset.pair;
  const pair = matchPairs.find((item) => item.id === card.dataset.pair);

  if (isPair) {
    pair.matched = true;
    progress.stars += 1;
    progress.streak += 1;
    progress.mastered[pair.key] = (progress.mastered[pair.key] || 0) + 1;
    if ((progress.mastered[pair.key] || 0) >= 3) {
      progress.achieved[pair.key] = true;
      progress.wrong = progress.wrong.filter((key) => key !== pair.key);
    }
    saveProgress();
    renderShell();
    selectedMatch = null;
    const done = matchPairs.every((item) => item.matched);
    renderMatchBoard(done ? "<ruby>全部<rt>ぜんぶ</rt></ruby>ペアになったよ！" : renderUnitText(pair.hint));
    if (done) setTimeout(() => { if (mode === "match") renderMatch(); }, 1300);
  } else {
    progress.streak = 0;
    saveProgress();
    renderShell();
    selectedMatch.classList.remove("selected");
    selectedMatch = null;
    card.classList.add("selected");
    setTimeout(() => mode === "match" && renderMatchBoard("この2まいはペアではないよ。もう<ruby>一度<rt>いちど</rt></ruby>ためそう。"), 450);
  }
}

function setMode(nextMode) {
  if (mode === "reward" && document.querySelector(".islands")) return;
  if (mode === "english") stopEnglishVoice();
  mode = nextMode;
  el.englishMode.classList.toggle("active", mode === "english");
  el.learnMode.classList.toggle("active", mode === "learn");
  el.quizMode.classList.toggle("active", mode === "quiz");
  el.matchMode.classList.toggle("active", mode === "match");
  el.visualMode.classList.toggle("active", mode === "visual");
  el.reviewMode.classList.toggle("active", mode === "review");

  if (mode === "learn") renderLearnMode();
  else if (mode === "match") renderMatch();
  else if (mode === "visual") renderVisualQuiz();
  else renderQuiz(mode === "review");
}

el.gameArea.addEventListener("click", (event) => {
  const learnTopic = event.target.closest("[data-learn-topic]");
  if (learnTopic) {
    openLearnTopic(learnTopic.dataset.learnTopic);
    return;
  }

  if (event.target.closest("[data-start-quiz]")) {
    if (!["decimal", "fraction", "clock"].includes(activeTopicId)) activeTopicId = "decimal";
    renderShell();
    setMode("quiz");
    return;
  }

  if (event.target.closest("[data-start-visual]")) {
    setMode("visual");
    return;
  }

  const answer = event.target.closest("[data-answer]");
  if (answer) answerQuestion(answer.dataset.answer);

  const decimalPart = event.target.closest("[data-decimal-part]");
  if (decimalPart) updateDecimalLesson(Number(decimalPart.dataset.decimalPart));

  const decimalDemo = event.target.closest("[data-decimal-demo]");
  if (decimalDemo) updateDecimalLesson(Number(decimalDemo.dataset.decimalDemo));

  const decimalConvert = event.target.closest("[data-decimal-convert]");
  if (decimalConvert) updateDecimalConversion(Number(decimalConvert.dataset.decimalConvert));

  const fractionPart = event.target.closest("[data-fraction-part]");
  if (fractionPart) updateFractionLesson(Number(fractionPart.dataset.fractionPart));

  const fractionDemo = event.target.closest("[data-fraction-demo]");
  if (fractionDemo) updateFractionLesson(Number(fractionDemo.dataset.fractionDemo));

  if (event.target.closest("[data-learn-next]")) {
    const key = ["fraction", "clock"].includes(activeTopicId) ? activeTopicId : "decimal";
    const lastStep = key === "clock" || key === "decimal" ? 4 : 3;
    learnStep[key] = Math.min(lastStep, learnStep[key] + 1);
    openLearnTopic(key);
    return;
  }

  if (event.target.closest("[data-learn-prev]")) {
    const key = ["fraction", "clock"].includes(activeTopicId) ? activeTopicId : "decimal";
    learnStep[key] = Math.max(1, learnStep[key] - 1);
    openLearnTopic(key);
    return;
  }

  const card = event.target.closest("[data-card]");
  if (card) handleMatch(card);
});

document.body.addEventListener("click", (event) => {
  if (event.target.closest("[data-play-reward]")) {
    startRewardGame();
    return;
  }
  if (event.target.closest(".next-question")) closeAnswerDialog();
});

document.body.addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;
  if (event.target.closest("[data-speak]")) return;
  const button = document.querySelector(".answer-dialog-backdrop .primary-button");
  if (button) {
    event.preventDefault();
    if (!event.repeat) button.click();
  }
});

el.learnMode.addEventListener("click", () => setMode("learn"));
el.quizMode.addEventListener("click", () => setMode("quiz"));
el.englishMode.addEventListener("click", () => {
  if (mode !== "english") setMode("english");
});
el.dailyGame.addEventListener("click", () => startRewardGame(true));
setInterval(updateGameButton, 1000);
window.addEventListener("pageshow", updateGameButton);
el.matchMode.addEventListener("click", () => setMode("match"));
el.visualMode.addEventListener("click", () => setMode("visual"));
el.reviewMode.addEventListener("click", () => setMode("review"));
el.bgmToggle.addEventListener("click", toggleBgm);
document.addEventListener("pointerdown", resumeBgmAfterGesture, { passive: true });

renderShell();
if (progress.playUntil > Date.now()) startRewardGame();
else if (round.answered === round.total) startRewardGame();
else setMode("quiz");
loadLocalBgmTracks().finally(() => {
  setBgmButtonState();
  startBgm();
});
