"use strict";

const skills = ["money","subtract","multiply","divide","length","measure","clock","decimal","fraction","chart"];
const skillKey = id => "story:" + id;

function nextStory(review) {
  const day = todayDailyProgress();
  if (review) {
    const keys = progress.wrong.filter(k => k.startsWith("story:"));
    if (!keys.length) return null;
    const key = keys[0];
    return story(key.slice(6));
  }
  if (!day.deck || !day.deck.length) day.deck = shuffle(skills);
  const id = day.deck[0];
  return story(id);
}

function story(id) {
  const r = randomInt;
  const key = skillKey(id);
  function build(prompt, n, unit, hint, formula, step = 1, visual = "") {
    const label = x => x + unit;
    const options = [n, ...shuffle([-1,1,2,-2,3,-3].map(i => n + step*i).filter(x => x >= 0)).slice(0,3)];
    return {key, prompt, answer: label(n), choices: shuffle(options.map(label)), hint, formula, visual};
  }
  const a = r(12,49), b = r(3,9), c = r(3,9);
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
      const delta = (r(0,1)?1:-1)*5*b;
      const t = normalizeClock(c,a+delta);
      const label = offset => {
        const x = normalizeClock(t.hour,t.minute+offset);
        return clockLabel(x.hour,x.minute);
      };
      return {key,visual:clockFaceSvg(c,a),prompt:`とけいは バスがつく じこくです。その ${Math.abs(delta)}分${delta>0?"あと":"まえ"}に あつまります。なんじ なんぷん？`,
        answer:label(0),choices:shuffle([0,5,-5,60].map(label)),formula:`${clockLabel(c,a)} ${delta>0?"+":"−"} ${Math.abs(delta)}分 = ${label(0)}`,
        hint:`ながいはりを ${delta>0?"右":"左"}まわりに、すうじ ${b}こぶん うごかそう。12を またぐと、じかんも 1つ ${delta>0?"すすむ":"もどる"}よ。`};
    }
    case "decimal":
    case "fraction": {
      const decimal = id === "decimal";
      const d = decimal ? 10 : r(5,9), m = r(2,d-2), n = r(1,m-1);
      const fmt = x => decimal ? (x/10).toFixed(1) : x+"/"+d;
      const choices = shuffle(Array.from({length:d-1},(_,i)=>i+1).filter(x=>x!==m-n)).slice(0,3);
      return {key,prompt:`ジュースが ${fmt(m)} L あります。${fmt(n)} L のむと、のこりは？`,
        answer:fmt(m-n)+" L",choices:shuffle([m-n,...choices].map(x=>fmt(x)+" L")),
        formula:`${fmt(m)} − ${fmt(n)} = ${fmt(m-n)} L`,hint:`1 L を ${d}こに おなじ大きさで わけよう。ひとつが ${fmt(1)} L。${m}こから ${n}こ とると ${m-n}こ のこるよ。`};
    }
    case "chart": {
      const visual = [["あか",b+c],["あお",c],["きいろ",a%9+2]].map(([name,x]) =>
        `<div class="fruit-row">${name}<span style="width:${x*4}%"></span>${x}人</div>`).join("");
      return build("すきないろを ききました。あかは あおより なん人 おおい？",b,"人",
        "ぼうの ながさを くらべよう。おなじぶんを とると、ちがいが わかるよ。",`${b+c} − ${c} = ${b}人`,1,visual);
    }
  }
}
