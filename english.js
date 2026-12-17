"use strict";

const englishThemes = [
  ["おみせやさん", w => w + ", please.", j => j + "を ください。", "please は「おねがいします」。",
    [["🍎","An apple","りんご"],["🍌","A banana","バナナ"],["🍕","Pizza","ピザ"],["🍔","A hamburger","ハンバーガー"],["🥛","Milk","ぎゅうにゅう"],["🍇","Grapes","ぶどう"]]],
  ["どうぶつえん", w => "I see " + (w === "elephant" ? "an " : "a ") + w + ".", j => j + "が みえるよ。", "I see は「みえるよ」。",
    [["🦁","lion","ライオン"],["🐘","elephant","ゾウ"],["🐼","panda","パンダ"],["🐒","monkey","サル"],["🐧","penguin","ペンギン"],["🦒","giraffe","キリン"]]],
  ["すきな いろ", w => "I like " + w + ".", j => j + "が すき。", "I like の あとに、すきな いろを いおう。",
    [["🔴","red","あか"],["🟡","yellow","きいろ"],["🔵","blue","あお"],["🟢","green","みどり"],["🟣","purple","むらさき"],["🟠","orange","オレンジいろ"]]],
  ["きょうの きぶん", w => "I'm " + w + ".", j => j + "。", "How are you? は「げんき？」。I'm で こたえよう。",
    [["😄","happy","うれしい"],["😢","sad","かなしい"],["😴","sleepy","ねむい"],["😠","angry","おこっているよ"],["🥶","cold","さむい"],["🥵","hot","あつい"]]],
  ["ほしを かぞえよう", w => w === "One" ? "One star." : w + " stars.", j => "ほしが " + j + " あるよ。", "ひとつは star、ふたつからは stars だよ。",
    ["One","Two","Three","Four","Five","Six"].map((w,i) => ["⭐".repeat(i+1),w,["ひとつ","ふたつ","みっつ","よっつ","いつつ","むっつ"][i]])]
];
const englishWords = [];
englishThemes.forEach(([title, sentence, meaning, tip, words]) => {
  for (const [icon, word, ja] of words) {
    englishWords.push({key:"en:" + word, title, icon, word, ja, tip,
      line:sentence(word), translation:meaning(ja)});
  }
});

let voice;
function stopEnglishVoice() {
  if (!voice) return;
  const previous = voice;
  voice = null;
  window.speechSynthesis.cancel();
  previous.oncancelled?.();
}

function canSpeakEnglish() {
  return Boolean(window.speechSynthesis && window.SpeechSynthesisUtterance);
}

function listenButton(line) {
  if (!canSpeakEnglish()) return "";
  return `<button type="button" class="en-listen" data-speak="${escapeHtml(line)}">▶ きく</button>`;
}

function speakEnglish(line, options = {}) {
  stopEnglishVoice();
  if (!canSpeakEnglish()) return options.error?.();
  const utterance = new SpeechSynthesisUtterance(line);
  utterance.lang = "en-US";
  utterance.rate = options.rate || 0.8;
  voice = utterance;
  utterance.oncancelled = options.cancel;
  utterance.onend = () => {
    if (voice !== utterance) return;
    voice = null;
    options.end?.();
  };
  utterance.onerror = () => {
    if (voice !== utterance) return;
    voice = null;
    if (options.error) options.error();
    else document.querySelectorAll(".en-listen").forEach(b => b.textContent = "もういちど きく");
  };
  try { window.speechSynthesis.speak(utterance); }
  catch { utterance.onerror(); }
}

document.addEventListener("click", event => {
  const button = event.target.closest("[data-speak]");
  if (button) speakEnglish(button.dataset.speak);
});

function nextEnglishWord() {
  // Interleave themes so each set of five visits every scene once.
  if (!progress.enDeck || !progress.enDeck.length) {
    const groups = englishThemes.map(([title]) => shuffle(englishWords.filter(w => w.title === title)));
    progress.enDeck = [];
    while (groups[0].length) {
      for (const group of groups) progress.enDeck.push(group.pop().key);
    }
  }
  const index = progress.enDeck.findIndex(key => key !== progress.lastEnglish && !progress.wrong.includes(key));
  if (index > 0) progress.enDeck.unshift(progress.enDeck.splice(index,1)[0]);
  return englishWords.find(w => w.key === progress.enDeck[0]);
}

function englishPicture(w) {
  return `<b class="en-picture${w.icon.startsWith("⭐") ? " en-stars" : ""}" role="img" aria-label="${w.ja}">${w.icon}</b>`;
}

function renderEnglish() {
  const due = progress.wrong.find(k => k.startsWith("en:") && reviewDue(k));
  const w = due ? englishWords.find(item => item.key === due) : nextEnglishWord();
  const picturePrompt = ((progress.turns || {}).en || 0) % 2 === 1;
  const others = shuffle(englishWords.filter(item => item.title === w.title && item !== w));
  const options = shuffle([w, ...others.slice(0,3)]);
  currentQuestion = {key:w.key, review:!!due, answer:w.word, formula:w.line, hint:w.translation + "　" + w.tip, options};
  acceptingAnswer = true;
  saveProgress();
  el.gameArea.innerHTML = `
    ${englishTabs()}
    <div class="quiz-layout choice-only english">
      <div class="question-panel">
        <div class="story-label"><span>${due ? "もういちど ・ " : ""}${w.title}</span><span>きょう ${todayDailyProgress().count || 0} もん せいかい</span></div>
        <div class="en-scene">
          ${picturePrompt ? englishPicture(w) : '<div class="en-guide" aria-hidden="true">🦊</div>'}
          ${picturePrompt ? "" : `<strong lang="en">${w.line}</strong>${listenButton(w.line)}`}
        </div>
        <strong>${picturePrompt ? "この えに あう えいごは？" : "どの えかな？"}</strong>
        <details class="en-help"><summary>ヒント ・ ことばずかん</summary>
          ${w.tip}
          <div class="en-dictionary">
            ${options.map(item => `<button type="button" data-speak="${item.line}" ${canSpeakEnglish() ? "" : "disabled"}>
              ${item.icon} ${item.ja}<br><b lang="en">${item.word}</b>
            </button>`).join("")}
          </div>
        </details>
      </div>
      <div class="feedback-panel choice-panel">
        <div class="choices">
          ${options.map((item,i) => `<button type="button" class="answer-button" data-answer="${item.word}">
            <span aria-hidden="true">${i+1}</span>${picturePrompt ? `<b lang="en">${item.line}</b>` : englishPicture(item)}
          </button>`).join("")}
        </div>
      </div>
      ${renderRoundProgress(null)}
    </div>`;
  if (picturePrompt) stopEnglishVoice();
  else speakEnglish(w.line);
}

function englishFeedback(correct, selected) {
  const choices = currentQuestion.options;
  const describe = item => item.icon + " " + item.word + "（" + item.ja + "）";
  const answer = choices.find(item => item.word === currentQuestion.answer);
  const picked = choices.find(item => item.word === selected);
  return (correct ? "Great! " : describe(picked) + " だね。<br>こんかいは ") + describe(answer);
}
