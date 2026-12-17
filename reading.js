"use strict";

const readingStories = [
  {
    id:"park", title:"My Blue Ball", ja:"あおい ボール",
    alt:"こうえんで、女の子が 白い犬に あおいボールを 見せています。",
    lines:[
      ["I am at the park.", "わたしは こうえんに います。"],
      ["This is my dog.", "この子は わたしの 犬です。"],
      ["I have a blue ball.", "あおい ボールを もっています。"],
      ["I throw the ball.", "ボールを なげます。"],
      ["My dog runs fast!", "うちの 犬は はしるのが はやい！"],
      ["He brings it back!", "ボールを もって もどってきたよ！"]
    ]
  },
  {
    id:"market", title:"Three Apples", ja:"りんごが みっつ",
    alt:"くだものやさんで、女の子が りんごを みっつ かごに 入れています。",
    lines:[
      ["I go to the market.", "いちばに 行きます。"],
      ["I see red apples.", "あかい りんごが 見えます。"],
      ["Three apples, please.", "りんごを みっつ ください。"],
      ["One for Mom.", "ひとつは お母さんに。"],
      ["One for Dad.", "ひとつは お父さんに。"],
      ["And one for me!", "そして ひとつは わたしに！"]
    ]
  },
  {
    id:"beach", title:"A Little Crab", ja:"ちいさな カニ",
    alt:"すなはまで、女の子が しろい かいがらの 下の カニを 見ています。",
    lines:[
      ["I am at the beach.", "わたしは すなはまに います。"],
      ["I see a white shell.", "しろい かいがらが 見えます。"],
      ["Look! It moves!", "見て！ うごいたよ！"],
      ["What is under the shell?", "かいがらの 下に 何が いるのかな？"],
      ["It is a little crab.", "ちいさな カニです。"],
      ["Hello, little crab!", "こんにちは、ちいさな カニさん！"]
    ]
  },
  {
    id:"night", title:"A Shooting Star", ja:"ながれぼし",
    alt:"女の子が まどから 月と ながれぼしを 見ています。",
    lines:[
      ["It is night.", "よるに なりました。"],
      ["I look at the sky.", "そらを 見上げます。"],
      ["I see the moon.", "月が 見えます。"],
      ["A shooting star!", "ながれぼしだ！"],
      ["I make a wish.", "おねがいごとを します。"],
      ["Good night, moon.", "おやすみ、お月さま。"]
    ]
  },
  {
    id:"shoe", title:"My Red Shoe", ja:"あかい くつは どこ？",
    alt:"あさ、ベッドの そばで 白い犬が あかい くつを くわえています。",
    lines:[
      ["Good morning!", "おはよう！"],
      ["It is time for school.", "学校に 行く 時間だよ。"],
      ["Where is my red shoe?", "わたしの あかい くつは どこ？"],
      ["I look under the bed.", "ベッドの 下を のぞきます。"],
      ["Oh! My dog has it!", "あっ！ うちの 犬が くわえてる！"],
      ["Can I have it back?", "かえして くれる？"]
    ]
  },
  {
    id:"pencil", title:"A Blue Pencil", ja:"あおい えんぴつ",
    alt:"きょうしつで 男の子が 女の子に あおい えんぴつを わたしています。",
    lines:[
      ["I want to draw a star.", "ほしを かきたいな。"],
      ["Can I borrow your blue pencil?", "きみの あおい えんぴつを かりても いい？"],
      ["Here you are.", "はい、どうぞ。"],
      ["Thank you!", "ありがとう！"],
      ["I draw two stars.", "ほしを ふたつ かきます。"],
      ["One for you and one for me!", "ひとつは きみに、もう ひとつは わたしに！"]
    ]
  },
  {
    id:"umbrella", title:"One Umbrella", ja:"ふたりで ひとつの かさ",
    alt:"雨の 中、ふたりの 子が 大きな あかい かさに 入って 歩いています。",
    lines:[
      ["It is raining.", "雨が ふっています。"],
      ["I have a big red umbrella.", "わたしは 大きな あかい かさを もっています。"],
      ["My friend has no umbrella.", "友だちは かさを もっていません。"],
      ["Come under my umbrella!", "わたしの かさに 入って！"],
      ["We walk home together.", "ふたりで いっしょに 歩いて かえります。"],
      ["Splash! My shoes are wet!", "バシャッ！ くつが ぬれちゃった！"]
    ]
  },
  {
    id:"lunch", title:"Lunch with Dad", ja:"お父さんと おひるごはん",
    alt:"女の子が お父さんと いっしょに パンに レタスと トマトを のせています。",
    lines:[
      ["Dad and I make a sandwich.", "お父さんと わたしで サンドイッチを 作ります。"],
      ["First, I put lettuce on the bread.", "まず、パンに レタスを のせます。"],
      ["Next, I add tomatoes.", "つぎに、トマトを のせます。"],
      ["Then Dad puts more bread on top.", "それから お父さんが 上に もう 一まい パンを のせます。"],
      ["We cut the sandwich in half.", "サンドイッチを 半分に 切ります。"],
      ["One half for Dad and one for me!", "お父さんと わたしで 半分こ！"]
    ]
  },
  {
    id:"library", title:"To the Library", ja:"としょかんへ",
    alt:"女の子と お母さんが としょかんの 前の おうだんほどうで 手を つないでいます。",
    lines:[
      ["Where is the library?", "としょかんは どこ？"],
      ["It is across the street.", "道の むこうがわだよ。"],
      ["The light is red.", "しんごうは 赤です。"],
      ["Mom and I wait.", "お母さんと わたしは まちます。"],
      ["Now the light is green!", "しんごうが 青に なったよ！"],
      ["We look both ways and cross.", "右と 左を よく 見て わたります。"]
    ]
  },
  {
    id:"sunflower", title:"My Sunflower", ja:"わたしの ひまわり",
    alt:"女の子が きいろい ひまわりに 水を あげています。ちょうちょが とんで きました。",
    lines:[
      ["I plant a little seed.", "小さな たねを まきます。"],
      ["I water it every day.", "毎日 水を あげます。"],
      ["Two green leaves come out.", "みどりの はっぱが 二まい 出てきます。"],
      ["My plant grows tall.", "ぐんぐん せが のびます。"],
      ["Look! A big yellow sunflower!", "見て！ 大きな きいろい ひまわりだ！"],
      ["Hello, little butterfly!", "こんにちは、小さな ちょうちょさん！"]
    ]
  }
];

const readingGlossary = {
  i:"わたしは", am:"～に います", at:"～で、～に", the:"その", park:"こうえん",
  this:"これ、この子", is:"～です", my:"わたしの", dog:"いぬ", have:"もっている",
  a:"ひとつの、いっぴきの", blue:"あおい", ball:"ボール", throw:"なげる", runs:"はしる",
  fast:"はやく", he:"この子（犬）", brings:"もってくる", back:"もとへ", go:"行く", to:"～へ", market:"いちば",
  see:"見える", red:"あかい", apples:"りんご（ふたついじょう）", three:"みっつ",
  please:"～を ください", one:"ひとつ", for:"～のために", mom:"お母さん", dad:"お父さん",
  and:"そして", me:"わたしに", beach:"すなはま", white:"しろい", shell:"かいがら",
  look:"見て", it:"それ", moves:"うごく", what:"何、なに", under:"～の 下に",
  little:"ちいさな", crab:"カニ", hello:"こんにちは", night:"よる", sky:"そら", moon:"月、つき",
  shooting:"ながれる", star:"ほし", make:"つくる", wish:"おねがいごと", good:"よい",
  shoe:"くつ（かたほう）", morning:"あさ", time:"時間、じかん", school:"学校、がっこう",
  where:"どこ", bed:"ベッド", oh:"あっ", has:"もっている", can:"～できる",
  pencil:"えんぴつ", want:"ほしい、～したい", draw:"えを かく", borrow:"かりる", your:"きみの",
  here:"ここ", you:"きみ", are:"～です", thank:"おれいを 言う", two:"ふたつ", stars:"ほし（ふたついじょう）",
  umbrella:"かさ", raining:"雨が ふっている", big:"大きな", friend:"友だち", no:"ひとつも ない",
  come:"来る", we:"わたしたち", walk:"歩く", home:"家へ", together:"いっしょに",
  splash:"バシャッ", shoes:"くつ（りょうほう）", wet:"ぬれている",
  lunch:"おひるごはん", with:"～と いっしょに", sandwich:"サンドイッチ",
  first:"まず", put:"おく、のせる", lettuce:"レタス", on:"～の 上に", bread:"パン",
  next:"つぎに", add:"くわえる", tomatoes:"トマト（ふたついじょう）", then:"それから",
  puts:"おく、のせる", more:"もっと、さらに", top:"いちばん 上", cut:"切る", in:"～に", half:"半分、はんぶん",
  library:"としょかん", across:"～の むこうがわに", street:"道、どうろ", light:"しんごう",
  wait:"まつ", now:"いま", green:"みどり色", both:"りょうほうの", ways:"むき、ほうこう", cross:"わたる",
  sunflower:"ひまわり", plant:"うえる", seed:"たね", water:"水を あげる", every:"～ごとに",
  day:"日、いちにち", leaves:"はっぱ", out:"外へ", grows:"そだつ", tall:"せが 高い",
  yellow:"きいろい", butterfly:"ちょうちょ"
};

// Give a phrase meaning where the individual words would be misleading.
const readingPhrases = [
  ["brings it back","それを もって もどる"],["look at","～を 見る"],
  ["shooting star","ながれぼし"],["make a wish","おねがいごとを する"],
  ["good night","おやすみ"],["it is night","よるです"],["what is","なにが いるの？"],
  ["good morning","おはよう"],["it is time for school","学校に 行く 時間だよ"],
  ["where is","～は どこ？"],["can i have it back","かえして くれる？"],
  ["want to draw","えを かきたい"],["can i borrow","かりても いい？"],
  ["here you are","はい、どうぞ"],["thank you","ありがとう"],
  ["it is raining","雨が ふっています"],["has no umbrella","かさを もっていない"],
  ["walk home","歩いて かえる"],["on top","いちばん 上に"],["in half","半分に"],
  ["across the street","道の むこうがわに"],["the light is green","しんごうが 青だ"],
  ["look both ways","右と 左を 見る"],["every day","毎日、まいにち"],
  ["come out","出てくる"],["grows tall","せが のびる"]
];

function readingMeaning(key,line) {
  if(key==="plant" && line.startsWith("My plant")) return "しょくぶつ、そだてている 草や 花";
  if(key==="green" && line.includes("light")) return "みどり色（しんごうの 青）";
  if(key==="look" && line.includes("look")) return "見る";
  if(key==="it" && line.includes("brings")) return "それ（ボール）";
  return readingGlossary[key];
}

function englishTabs() {
  return `<div class="english-tabs" role="group" aria-label="えいご">
    <button type="button" data-english-tab="reading" aria-pressed="${mode==="reading"}">おはなし</button>
    <button type="button" data-english-tab="english" aria-pressed="${mode==="english"}">クイズ</button>
  </div>`;
}

function readingWords(line) {
  return line.split(" ").map(token => {
    const word=token.replace(/[.,!?]/g,"");
    return `<button type="button" lang="en" class="read-word" data-word="${word}" aria-pressed="false">${token}</button>`;
  }).join(" ");
}

function renderReading() {
  stopEnglishVoice();
  currentQuestion=null;
  acceptingAnswer=false;
  const state=progress.reader || (progress.reader={story:"park",days:7,log:{}});
  const index=Math.max(0,readingStories.findIndex(item=>item.id===state.story));
  const story=readingStories[index];
  const dates=state.log[story.id] || (state.log[story.id]=[]);
  const readToday=dates.includes(todayKey());
  const total=state.days;
  const complete=dates.length>=total;
  // The first four covers share a 2x2 image; the next six share a 3x2 image.
  const picture=(i)=>i<4
    ? `background-position:${i%2*100}% ${Math.floor(i/2)*100}%`
    : `background-image:url('./assets/reading-more.png');background-size:300% 200%;background-position:${(i-4)%3*50}% ${Math.floor((i-4)/3)*100}%`;
  el.gameArea.innerHTML=`${englishTabs()}
  <div class="reader">
    <section class="reader-cover">
      <div class="reader-art" role="img" aria-label="${story.alt}" style="${picture(index)}"></div>
      <div class="story-shelf" role="group" aria-label="おはなしを えらぶ">
        ${readingStories.map((item,i)=>{
          const finished=(state.log[item.id] || []).length>=total;
          const label=`${i+1}. ${item.ja}${finished?"（たっせい）":""}`;
          return `<button type="button" data-story="${i}" aria-label="${label}" title="${label}" aria-pressed="${i===index}">
            <span style="${picture(i)}"></span>${finished?'<b aria-hidden="true">★</b>':""}</button>`;
        }).join("")}
      </div>
    </section>
    <section class="reader-page">
      <div class="reader-heading">
        <h2>${readingWords(story.title)}</h2>
        <span lang="ja">${index+1} / ${readingStories.length}　${story.ja}</span>
      </div>
      <div class="reader-tools">
        <button type="button" class="listen-all">▶ ぜんぶ きく</button>
        <button type="button" class="read-slow" aria-pressed="${!!state.slow}">ゆっくり</button>
        <button type="button" class="read-ja" aria-pressed="${!!state.translate}">にほんご</button>
      </div>
      <div class="reading-error" role="status"></div>
      <div class="reader-lines">
        ${story.lines.map(([line,translation],i)=>`<div class="reader-row" data-row="${i}">
          <button type="button" class="read-sentence" title="この ぶんを きく" aria-label="${i+1}ばんを きく">▶</button>
          <div class="reading-copy">${readingWords(line)}<div class="line-ja">${translation}</div></div>
        </div>`).join("")}
      </div>
      <div class="word-note" role="status" hidden></div>
    </section>
    <section class="reader-log">
      <div class="reading-count"><strong>${complete?"もくひょう たっせい！":"おんどくスタンプ"}</strong>　${Math.min(dates.length,total)} / ${total}日</div>
      <div class="reading-period" role="group" aria-label="もくひょう">
        ${[7,30].map(n=>`<button type="button" data-period="${n}" aria-pressed="${total===n}">${n}日</button>`).join("")}
      </div>
      <div class="reading-stamps" data-size="${total}" aria-hidden="true">${Array.from({length:total},(_,i)=>
        i<dates.length?"<i class='done'>★</i>":`<i>${i+1}</i>`).join("")}</div>
      <button type="button" class="read-done" ${readToday?"disabled":""}>${readToday?"きょうは よめたよ！":"きょうの おんどく おわり"}</button>
    </section>
  </div>`;

  const reader=el.gameArea.querySelector(".reader");
  const rows=Array.from(reader.querySelectorAll(".reader-row"));
  const all=reader.querySelector(".listen-all");
  const note=reader.querySelector(".word-note");
  const error=reader.querySelector(".reading-error");
  const playLabel=all.textContent;
  let selected=null;
  let mutedByReader=false;
  reader.classList.toggle("show-ja",!!state.translate);

  function clearPlaying() {
    all.textContent=playLabel;
    for(const row of rows) row.classList.remove("playing-line");
    if(mutedByReader && bgmAudio) bgmAudio.muted=false;
    mutedByReader=false;
  }
  function unavailable() {
    clearPlaying();
    error.textContent="おとが でません。にほんごを みよう。";
    reader.classList.add("show-ja");
    reader.querySelector(".read-ja").setAttribute("aria-pressed","true");
  }
  function play(text,end=clearPlaying) {
    error.textContent="";
    all.textContent="■ とめる";
    if(bgmAudio && !bgmAudio.muted) {
      bgmAudio.muted=true;
      mutedByReader=true;
    }
    speakEnglish(text,{rate:state.slow ? .58 : .82,end,cancel:clearPlaying,error:unavailable});
  }
  function playRow(i,continuous) {
    for(const row of rows) row.classList.remove("playing-line");
    rows[i].classList.add("playing-line");
    const bounds=rows[i].getBoundingClientRect();
    if(continuous && (bounds.bottom>innerHeight || bounds.top<0)) {
      rows[i].scrollIntoView({block:"nearest"});
    }
    play(story.lines[i][0],()=>{
      if(continuous && i+1<rows.length) playRow(i+1,true);
      else clearPlaying();
    });
  }
  function clearNote() {
    if(selected) selected.setAttribute("aria-pressed","false");
    note.hidden=true;
    selected=null;
  }
  function lookup(btn) {
    clearNote();
    selected=btn;
    btn.setAttribute("aria-pressed","true");
    const word=btn.dataset.word;
    const key=word.toLowerCase();
    const row=btn.closest(".reader-row,.reader-heading");
    const line=row.dataset.row===undefined?story.title:story.lines[Number(row.dataset.row)][0];
    const phrase=readingPhrases.find(([words])=>line.toLowerCase().includes(words) && words.split(" ").includes(key));
    const meaning=readingMeaning(key,line);
    note.innerHTML=`<strong lang="en">${word}</strong><span>${meaning}</span>
      <button type="button" data-replay aria-label="もういちど きく">▶</button>
      <button type="button" data-dismiss aria-label="とじる">×</button>
      ${phrase?`<small><b lang="en">${phrase[0]}</b>　${phrase[1]}</small>`:""}`;
    row.after(note);
    note.hidden=false;
    play(word);
    if(note.getBoundingClientRect().bottom>window.innerHeight) note.scrollIntoView({block:"nearest"});
  }
  reader.addEventListener("click",event=>{
    const btn=event.target.closest("button");
    if(!btn) return;
    if(btn===all && voice) return stopEnglishVoice();
    stopEnglishVoice();
    if(btn.dataset.word) return lookup(btn);
    if(btn.hasAttribute("data-replay")) return play(selected.dataset.word);
    clearNote();
    if(btn===all) return playRow(0,true);
    if(btn.matches(".read-sentence")) return playRow(Number(btn.closest(".reader-row").dataset.row),false);
    if(btn.hasAttribute("data-dismiss")) return;
    if(btn.matches(".read-ja,.read-slow")) {
      const setting=btn.matches(".read-ja")?"translate":"slow";
      state[setting]=btn.getAttribute("aria-pressed")!=="true";
      btn.setAttribute("aria-pressed",String(state[setting]));
      reader.classList.toggle("show-ja",!!state.translate);
      saveProgress();
      return;
    }
    if(btn.dataset.story) state.story=readingStories[Number(btn.dataset.story)].id;
    else if(btn.dataset.period) state.days=Number(btn.dataset.period);
    else if(btn.matches(".read-done")) {
      if(!dates.includes(todayKey())) dates.push(todayKey());
    } else return;
    saveProgress();
    renderReading();
  });
  if(!canSpeakEnglish()) unavailable();
}

document.addEventListener("visibilitychange",()=>{
  if(document.hidden && mode==="reading") stopEnglishVoice();
});
