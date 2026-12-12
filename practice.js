"use strict";

const skills = ["money","subtract","multiply","divide","length","measure","clock","decimal","fraction","chart"];
const skillKey = id => "story:" + id;

function reviewDue(key) {
  const item = (progress.schedule || {})[key];
  if (!item) return true;
  if (item.day !== todayKey()) return true;
  return !item.passed && ((progress.turns || {})[key.split(":")[0]] || 0) >= item.after;
}

function recordPractice(key, correct) {
  const subject = key.split(":")[0];
  const turns = progress.turns || (progress.turns = {});
  turns[subject] = (turns[subject] || 0) + 1;
  const schedule = progress.schedule || (progress.schedule = {});
  const pending = progress.wrong.includes(key);
  if (correct && !pending) return;
  if (correct && !reviewDue(key)) return;
  progress.wrong = progress.wrong.filter(k => k !== key);
  if (correct && schedule[key] && schedule[key].passed) {
    delete schedule[key];
    return;
  }
  progress.wrong.push(key);
  schedule[key] = {day:todayKey(), passed:correct, after:turns[subject]+2};
}

function nextStory() {
  const day = todayDailyProgress();
  const slot = (day.mathCount || 0) % 10;
  const basic = skills.filter(id => id !== "clock" && id !== "chart");
  if (!day.practiceDeck || !day.practiceDeck.length) day.practiceDeck = shuffle(basic);
  const review = [3,7].includes(slot) && progress.wrong.find(k => k.startsWith("story:") && reviewDue(k));
  let id = day.practiceDeck[0];
  let kind = "おはなしもんだい";
  if (review) {
    id = review.slice(6);
    kind = "もういちど";
  } else if (slot === 2 || slot === 6) {
    id = slot === 2 ? "clock" : "chart";
    kind = "えで かんがえよう";
  } else if (slot === 9) {
    id = "challenge";
    kind = "スペシャルチャレンジ";
  } else {
    if (day.practiceDeck.length > 1 && id === progress.lastSkill) {
      day.practiceDeck.push(day.practiceDeck.shift());
      id = day.practiceDeck[0];
    }
  }
  return {...freshStory(id), kind, basic:kind === "おはなしもんだい"};
}

function freshStory(id) {
  // Keep only short fingerprints and the previous scene, never the question text.
  const recent = progress.recent || (progress.recent = {});
  const history = recent[id] || { hashes: [], scene: randomInt(0,1) };
  const scene = 1 - history.scene;
  let q, hash;
  for (let attempt=0; attempt<40; attempt++) {
    q = story(id,scene);
    hash = 0;
    for (const ch of q.prompt + q.formula) hash = (Math.imul(hash,31)+ch.charCodeAt(0)) | 0;
    if (!history.hashes.includes(hash)) break;
  }
  recent[id] = {scene, hashes: history.hashes.concat(hash).slice(-16)};
  progress.lastSkill = id;
  saveProgress();
  return q;
}

function story(id, alternate = false) {
  const r = randomInt;
  const key = skillKey(id);
  function build(prompt, n, unit, hint, formula, step = 1, visual = "") {
    const label = x => x + unit;
    const options = [n, ...shuffle([-1,1,2,-2,3,-3].map(i => n + step*i).filter(x => x >= 0)).slice(0,3)];
    return {key, prompt, answer: label(n), choices: shuffle(options.map(label)), hint, formula, visual};
  }
  const a = r(12,49), b = r(3,9), c = r(3,9);
  if (id === "weight") {
    const grams = a*10;
    return build(`りんごが ${grams} g。はこと あわせて 1 kg です。はこは なん g？`,
      1000-grams," g","1 kg は 1000 g。りんごの おもさを ひこう。",`1000 − ${grams} = ${1000-grams} g`,50);
  }
  if (id === "blocks") {
    const width = r(2,5), height = r(2,4);
    return build(`つみきで かべを つくったよ。うしろに つみきは ないよ。あと ${b}こ たすと ぜんぶで なんこ？`,
      width*height+b,"こ",`1だんに ${width}こ。それが ${height}だん。あとから たすぶんも わすれずにね。`,
      `${width} × ${height} ＋ ${b} = ${width*height+b}こ`,1,blockWall(width,height));
  }
  if (id === "challenge") {
    const [item, group] = alternate ? ["シール","チーム"] : ["クッキー","クラス"];
    return build(`${item}が 1ふくろに ${a}まい。 ${b}ふくろ あります。${b}${group}に ${c}まいずつ くばると、のこりは なんまい？`,
      (a-c)*b,"まい",`ぜんぶで ${a*b}まい。くばるのは ${c} × ${b} で ${c*b}まい。ぜんぶから ひこう。`,
      `${a} × ${b} − ${c} × ${b} = ${(a-c)*b}まい`,b);
  }
  if (alternate) {
    switch (id) {
      case "money":
        return build(`1本 ${a*2}円の えんぴつを ${b}本と、${c*10}円の けしゴムを かいます。ぜんぶで？`,
          a*2*b+c*10,"円",`えんぴつだけで ${a*2} × ${b} = ${a*2*b}円。けしゴムのぶんも たそう。`,`${a*2*b} + ${c*10} = ${a*2*b+c*10}円`,10);
      case "subtract":
        return build(`バスに ${a}人 のっています。${b}人 おりて、${c+1}人 のりました。いまは？`,
          a-b+c+1,"人",`おりたあとは ${a-b}人。のってきた人を たそう。`,`${a} − ${b} + ${c+1} = ${a-b+c+1}人`);
      case "multiply":
        return build(`ホールの いすは 1れつに ${a}こ。おなじ れつが ${b+10}れつ あります。いすは ぜんぶで？`,
          a*(10+b),"こ",`10れつで ${a*10}こ。あと ${b}れつは ${a*b}こだよ。`,`${a} × ${10+b} = ${a*(10+b)}こ`,10);
      case "divide":
        return build(`クッキー ${b*c}まいを 1ふくろに ${c}まいずつ いれます。ふくろは いくつ？`,
          b,"ふくろ",`${c}まいずつ ${b}ふくろで ${b*c}まいに なるよ。`,`${b*c} ÷ ${c} = ${b}ふくろ`);
      case "length":
        return build(`いえから えきまで ${b} km、そこから こうえんまで ${a*10} m。あわせて なん m？`,
          b*1000+a*10," m",`1 km は 1000 m。${b} km は ${b*1000} m だよ。`,`${b*1000} + ${a*10} = ${b*1000+a*10} m`,100);
      case "measure":
        return build(`こむぎこが ${b} kg あります。パンに ${a*10} g つかうと、のこりは なん g？`,
          b*1000-a*10," g",`1 kg は 1000 g。g に そろえてから ひこう。`,`${b*1000} − ${a*10} = ${b*1000-a*10} g`,100);
    }
  }
  switch (id) {
    case "money": {
      const price = a*5, drink = b*10;
      return build(`500円で ${price}円のパンと ${drink}円のジュースを かいます。おつりはいくら？`,
        500-price-drink,"円","まず、パンとジュースをあわせよう。はらったおかねから ひくと、おつりになるよ。",
        `${price} + ${drink} = ${price+drink}、500 − ${price+drink} = ${500-price-drink}円`,10);
    }
    case "subtract":
      return build(`としょしつに 本が ${a+b*10}さつ。きょう ${a}さつ かしだしました。のこりは？`,
        b*10,"さつ","かしだしたぶんだけ 本がへるね。はじめのかずから ひこう。",`${a+b*10} − ${a} = ${b*10}さつ`,5);
    case "multiply": {
      const bags = r(11,18);
      return build(`シールが ひとふくろに ${a}まい。おなじふくろが ${bags}こ あります。ぜんぶで？`,
        a*bags,"まい",`10ふくろで ${a*10}まい。あと ${bags-10}ふくろの ${a*(bags-10)}まいを たそう。`,`${a} × ${bags} = ${a*bags}まい`,10);
    }
    case "divide":
      return build(`いちご ${b*c}こを ${b}人で おなじかずずつ わけます。1人ぶんは？`,
        c,"こ",`${b}のだんで ${b*c}になるところを さがそう。${b} × ${c} = ${b*c} だから、1人 ${c}こだね。`,`${b*c} ÷ ${b} = ${c}こ`);
    case "length":
      return build(`リボンは ${b} m あります。${a} cm つかうと、のこりは なん cm？`,
        b*100-a," cm",`1 m は 100 cm。${b} m を ${100*b} cm にしてから ひこう。`,`${100*b} − ${a} = ${100*b-a} cm`,10);
    case "measure": {
      const [thing,u,v] = r(0,1) ? ["おこめ","kg","g"] : ["おちゃ","L","mL"];
      return build(`${thing}が ${b} ${u} あります。さらに ${a*10} ${v} もらうと、あわせて なん ${v}？`,
        b*1000+a*10," "+v,`1 ${u} は 1000 ${v}。まず ${b} ${u} を ${b*1000} ${v} にそろえよう。`,`${b*1000} + ${a*10} = ${b*1000+a*10} ${v}`,100);
    }
    case "clock": {
      const delta = (alternate?1:-1)*5*b;
      const t = normalizeClock(c,a+delta);
      const label = offset => {
        const x = normalizeClock(t.hour,t.minute+offset);
        return clockLabel(x.hour,x.minute);
      };
      return {key,visual:clockFaceSvg(c,a),prompt:alternate
        ? `とけいの じこくから ${delta}分 本を よみます。おわるのは なんじ なんぷん？`
        : `バスは とけいの じこくに でます。${-delta}分まえに あつまるなら なんじ なんぷん？`,
        answer:label(0),choices:shuffle([0,5,-5,60].map(label)),formula:`${clockLabel(c,a)} ${delta>0?"+":"−"} ${Math.abs(delta)}分 = ${label(0)}`,
        hint:`ながいはりを ${delta>0?"右":"左"}まわりに、すうじ ${b}こぶん うごかそう。12を またぐと、じかんも 1つ ${delta>0?"すすむ":"もどる"}よ。`};
    }
    case "decimal":
    case "fraction": {
      const decimal = id === "decimal";
      const d = decimal ? 10 : r(5,9), m = r(2,d-2), n = r(1,m-1);
      const fmt = x => decimal ? (x/10).toFixed(1) : x+"/"+d;
      if (alternate) {
        const unit = decimal ? " m" : "こ";
        const prompt = decimal ? `あかい ひもが ${fmt(m-n)} m、あおい ひもが ${fmt(n)} m。あわせて？`
          : `ピザを おひるに ${fmt(m-n)}こ、よるに ${fmt(n)}こ たべました。あわせて？`;
        const pool = Array.from({length:d-1},(_,i)=>i+1).filter(x=>x!==m);
        return {key,prompt,answer:fmt(m)+unit,choices:shuffle([m,...shuffle(pool).slice(0,3)].map(x=>fmt(x)+unit)),
          formula:`${fmt(m-n)} + ${fmt(n)} = ${fmt(m)}${unit}`,
          hint:`${fmt(1)}${unit} を ひとつぶんと かんがえよう。${m-n} + ${n} = ${m} だから、${m}こぶんだね。`};
      }
      const choices = shuffle(Array.from({length:d-1},(_,i)=>i+1).filter(x=>x!==m-n)).slice(0,3);
      return {key,prompt:decimal ? `ジュースが ${fmt(m)} L あります。${fmt(n)} L のむと、のこりは？`
        : `ペンキが ${fmt(m)} L あります。かべに ${fmt(n)} L ぬると、のこりは？`,
        answer:fmt(m-n)+" L",choices:shuffle([m-n,...choices].map(x=>fmt(x)+" L")),
        formula:`${fmt(m)} − ${fmt(n)} = ${fmt(m-n)} L`,hint:`1 L を ${d}こに おなじ大きさで わけよう。ひとつが ${fmt(1)} L。${m}こから ${n}こ とると ${m-n}こ のこるよ。`};
    }
    case "chart": {
      const names = alternate ? ["りんご","ぶどう","みかん"] : ["あか","あお","きいろ"];
      const visual = [[names[0],b+c],[names[1],c],[names[2],a%9+2]].map(([name,x]) =>
        `<div class="fruit-row">${name}<span style="width:${x*4}%"></span>${x}人</div>`).join("");
      if (alternate) return build("すきな くだものを ききました。りんごと ぶどうは あわせて なん人？",b+c+c,"人",
        "りんごと ぶどうの ぼうを よんで、ふたつの かずを たそう。",`${b+c} + ${c} = ${b+c+c}人`,1,visual);
      return build("すきないろを ききました。あかは あおより なん人 おおい？",b,"人",
        "ぼうの ながさを くらべよう。おなじぶんを とると、ちがいが わかるよ。",`${b+c} − ${c} = ${b}人`,1,visual);
    }
  }
}
