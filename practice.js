"use strict";

const sceneCounts = {
  money:5, subtract:5, multiply:5, divide:5, length:5, measure:4, weight:4,
  decimal:5, fraction:5, large:4, clock:5, chart:5, blocks:4, geometry:4, age:10, challenge:6
};
const skills = Object.keys(sceneCounts).filter(id => id !== "challenge");
const illustrated = ["clock","chart","blocks","geometry"];
const basicSkills = skills.filter(id => !illustrated.includes(id) && id !== "age");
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

// Keep shuffled decks across days. A new cycle must not start with yesterday's last card.
function drawCard(decks, name, cards, last) {
  if (!decks[name]?.length) decks[name] = shuffle(cards);
  const deck = decks[name];
  if (deck.length > 1 && deck[0] === last) deck.push(deck.shift());
  return deck.shift();
}

function nextStory() {
  const decks = progress.mathDecks || (progress.mathDecks={});
  const turn = progress.turns?.story || 0;
  const review = [3,7].includes(turn%10) && progress.wrong.find(k =>
    k.startsWith("story:") && k !== skillKey(progress.lastSkill) && reviewDue(k));
  if (review) return {...freshStory(review.slice(6)),kind:"もういちど"};
  const group = drawCard(decks,"order",[...Array(6).fill("basic"),"age","picture","picture","challenge"],progress.lastSkill);
  const id = group==="basic" ? drawCard(decks,group,basicSkills,progress.lastSkill)
    : group==="picture" ? drawCard(decks,group,illustrated,progress.lastSkill) : group;
  const kind = {basic:"おはなしもんだい",age:"としくらべ",picture:"えで かんがえよう",challenge:"スペシャルチャレンジ"};
  return {...freshStory(id), kind:kind[group]};
}

function freshStory(id) {
  // Save scene numbers and short fingerprints, never the question text.
  const recent = progress.recent || (progress.recent = {});
  const history = recent[id] || { hashes: [] };
  const scene = drawCard(history,"remaining",Array.from({length:sceneCounts[id]},(_,i)=>i),history.scene);
  let q, hash;
  for (let attempt=0; attempt<40; attempt++) {
    q = story(id,scene);
    hash = 0;
    for (const ch of q.prompt + q.formula) hash = (Math.imul(hash,31)+ch.charCodeAt(0)) | 0;
    if (!history.hashes.includes(hash)) break;
  }
  recent[id] = {scene, remaining:history.remaining, hashes: history.hashes.concat(hash).slice(-40)};
  progress.lastSkill = id;
  saveProgress();
  return q;
}

function ageStory(scene) {
  const [a,b,c,d] = shuffle(["ゆい","れん","あおい","はる","りく","みお","そら","なな","たく","さき"]);
  const base = randomInt(8,11);
  const gap = randomInt(1,3);
  const other = gap%3+1;
  const age = n => n+"さい";
  const known = (name,n) => `${name}は ${age(n)}です。`;
  const describe = diff => age(Math.abs(diff))+(diff>0?" 年上":" 年下");
  const relation = (who,ref,diff) => `${who}は ${ref}より ${describe(diff)}`;
  const calc = (start,diff) => `${start} ${diff>0?"+":"−"} ${Math.abs(diff)} = ${start+diff}`;

  function question(people,prompt,options,formula,hint) {
    const answer = options[0];
    const pool = [...new Set(options)].slice(0,4);
    return {key:skillKey("age"),prompt,answer,choices:shuffle(pool),formula,hint,
      ageOrder:people.sort((p,q)=>p[1]-q[1])};
  }
  if (scene<4) {
    // The known age can belong to either side of the comparison.
    const diff = scene%2===0 ? gap : -gap;
    const reverse = scene>=2;
    const statement = reverse ? relation(b,a,-diff) : relation(a,b,diff);
    return question([[a,base+diff],[b,base]],
      `${known(b,base)}${statement}です。${a}は 何さい？`,
      [base+diff,base-diff,base,base+diff+Math.sign(diff)].map(age),
      calc(base,diff)+"さい",
      `${reverse?"ふたりを 入れかえると、":"「より」の 前の "+b+"と くらべるよ。"}${relation(a,b,diff)}。だから ${base}${diff>0?"に":"から"} ${gap}を ${diff>0?"たす":"ひく"}よ。`);
  }
  if (scene===4) {
    const diff = randomInt(0,1) ? gap : -gap;
    return question([[a,base+diff],[b,base]],
      `${known(b,base)}${relation(a,b,diff)}です。では、${b}は ${a}より 何さい 年上かな？ それとも 年下かな？`,
      [-diff,diff,other,-other].map(describe),relation(b,a,-diff),
      `ふたりを 入れかえると、年上と 年下も 入れかわるよ。としの さは ${age(gap)}の ままだね。`);
  }
  if (scene===5 || scene===6) {
    const sign = scene===5 ? 1 : -1;
    const mid = base+sign*gap, end = mid+sign*other;
    const prompt = `${known(a,base)}${relation(a,b,-sign*gap)}です。${relation(c,b,sign*other)}です。${c}は 何さい？`;
    return question([[a,base],[b,mid],[c,end]],prompt,
      [end,mid,mid-sign*other,base-sign*(gap+other)].map(age),
      `${calc(base,sign*gap)}、${calc(mid,sign*other)}`,
      `まず ${relation(b,a,sign*gap)}だから ${age(mid)}。つぎに ${c}は そこから ${other}を ${sign>0?"たす":"ひく"}と ${age(end)}だよ。`);
  }
  if (scene===7 || scene===8) {
    const sign = scene===7 ? 1 : -1;
    const far = gap+other;
    const swapped = randomInt(0,1);
    const x = sign*(swapped?gap:far), y = sign*(swapped?far:gap);
    return question([[a,base],[b,base+x],[c,base+y]],
      `${known(a,base)}${relation(b,a,x)}です。${relation(c,a,y)}です。${b}は ${c}より どうかな？`,
      [x-y,y-x,far+gap,-far-gap].map(describe),relation(b,c,x-y),
      `ふたりとも ${a}より 年${sign>0?"上":"下"}だね。${b}は ${age(base+x)}、${c}は ${age(base+y)}。さは ${far} − ${gap} = ${age(other)}だよ。`);
  }
  const extra = randomInt(1,2);
  const people = [[a,base],[b,base-gap],[c,base+other],[d,base-gap-extra]];
  const oldest = randomInt(0,1);
  return question(people,
    `${known(a,base)}${relation(a,b,gap)}です。${relation(c,a,other)}です。${relation(b,d,extra)}です。${oldest?"上":"下"}から 2ばん目は だれ？`,
    oldest?[a,b,c,d]:[b,a,c,d],`${oldest?"上":"下"}から 2ばん目は ${oldest?a:b}`,
    `${d}は ${b}より 年下で、${b}は ${a}より 年下。${c}が いちばん 年上だよ。${oldest?"右":"左"}から 2人目を 見よう。`);
}

function story(id, scene = 0) {
  if (id === "age") return ageStory(scene);
  const alternate = scene === 1;
  const r = randomInt;
  const key = skillKey(id);
  function build(prompt, n, unit, hint, formula, step = 1, visual = "") {
    const label = x => x + unit;
    const options = [n, ...shuffle([-1,1,2,-2,3,-3].map(i => n + step*i).filter(x => x >= 0)).slice(0,3)];
    return {key, prompt, answer: label(n), choices: shuffle(options.map(label)), hint, formula, visual};
  }
  const a = r(12,49), b = r(3,9), c = r(3,9);
  if (id === "large") {
    const x = r(2,8), y = r(1,9), z = r(1,9);
    const total = x*10000+y*1000+z*10;
    if (scene===0) return build(`まつりの おきゃくさんは ${x}万${y}千${z*10}人。すうじだけで 書くと 何人？`,
      total,"人","一万、千、百、十、一の じゅんに ならべよう。百と 一の くらいには 0 を 書くよ。",`${x*10000} + ${y*1000} + ${z*10} = ${total}人`,100);
    if (scene===1) return build(`こうじょうで 100まいの 紙の たばを ${a}こ つくったよ。紙は ぜんぶで 何まい？`,
      a*100,"まい","100 が いくつ あるかな？ たばの 数の 右に 0 を 2つ つけよう。",`100 × ${a} = ${a*100}まい`,100);
    if (scene===2) return build(`えきの きのうの おきゃくさんは ${total}人。きょうは 1000人 ふえたよ。きょうは 何人？`,
      total+1000,"人","千の くらいに 1 を たそう。10に なったら 一万の くらいに くり上がるよ。",`${total} + 1000 = ${total+1000}人`,1000);
    return build(`としょかんの 本は ${a*1000+b*100}さつ。あと 何さつで ${(a+1)*1000}さつに なる？`,
      1000-b*100,"さつ",`あと いくつで 1000 に なるかな？ 100 が ${b}こ あるから、あと ${10-b}こだね。`,`${(a+1)*1000} − ${a*1000+b*100} = ${1000-b*100}さつ`,100);
  }
  if (id === "geometry") {
    const circle = scene < 2;
    const side = r(4,16);
    const base = scene===3 ? r(side-2,side-1) : side;
    const halfWidth = 60*base/Math.sqrt(side*side-base*base/4);
    const radius = r(3,15);
    const drawing = circle
      ? `<circle cx="110" cy="75" r="60" fill="#def5fc" stroke="#16738a" stroke-width="3"/>
         <path d="M${scene===0?110:50} 75H170" stroke="#d94732" stroke-width="4"/>
         <circle cx="110" cy="75" r="4" fill="#183954"/>
         <text x="${scene===0?140:110}" y="63">${scene===0?radius:radius*2} cm</text>`
      : `<path d="M110 17L${110-halfWidth} 137H${110+halfWidth}Z" fill="#fff0c6" stroke="#af6521" stroke-width="3"/>
         <text x="42" y="74">${side} cm</text><text x="178" y="74">${side} cm</text>
         <text x="110" y="128">${scene===2?side:"?"} cm</text>`;
    const visual = `<svg width="220" height="150" viewBox="0 0 220 150" style="display:block;margin:auto;max-width:100%" font-size="16" text-anchor="middle" fill="#173650" aria-hidden="true">${drawing}</svg>`;
    if (scene===0) return build(`まるい おさらの まん中から はしまで ${radius} cm。まん中を とおる ちょっけいは 何 cm？`,
      radius*2," cm","まん中から はしまでが はんけい。ちょっけいは はんけい 2つぶんだよ。",`${radius} × 2 = ${radius*2} cm`,1,visual);
    if (scene===1) return build(`ちょっけい ${radius*2} cm の 円を かきます。コンパスは 何 cm ひらく？`,
      radius," cm","コンパスは まん中から はしまでの 長さに ひらくよ。ちょっけいの 半分だね。",`${radius*2} ÷ 2 = ${radius} cm`,1,visual);
    if (scene===2) return build(`3つの へんが どれも ${side} cm の 三角の はた。まわりに ぬいつける ひもは 何 cm いる？`,
      side*3," cm","おなじ 長さの へんが 3本。ひとまわりは 3本ぶんだね。",`${side} × 3 = ${side*3} cm`,2,visual);
    return build(`三角の かざりに ひもを ${2*side+base} cm つかったよ。2つの へんが どちらも ${side} cm なら、下の へんは 何 cm？`,
      base," cm","わかっている 2本を たして、ひも ぜんぶの 長さから ひこう。",`${2*side+base} − (${side} + ${side}) = ${base} cm`,1,visual);
  }
  if (id === "weight") {
    if (scene===1) return build(`かばんだけで ${a*10} g。本を 入れると ${a*10+b*100} g。本だけで 何 g？`,
      b*100," g","かばんと 本を あわせた おもさから、かばんだけの おもさを ひこう。",`${a*10+b*100} − ${a*10} = ${b*100} g`,50);
    if (scene===2) return build(`1こ ${a*5} g の じゃがいもを ${b}こ、なべに 入れたよ。じゃがいもは ぜんぶで 何 g？`,
      a*5*b," g","おなじ おもさが いくつぶん あるかな？ 1この おもさに 数を かけよう。",`${a*5} × ${b} = ${a*5*b} g`,5);
    if (scene===3) return build(`にもつは ${b} kg ${a*10} g。${b+1} kg まで おくれるよ。あと 何 g 入る？`,
      1000-a*10," g",`あと 1 kg ぶんの うち、もう ${a*10} g 入っているよ。1 kg は 1000 g だね。`,`1000 − ${a*10} = ${1000-a*10} g`,10);
    const grams = a*10;
    return build(`りんごが ${grams} g。はこと あわせて 1 kg です。はこは なん g？`,
      1000-grams," g","1 kg は 1000 g。りんごの おもさを ひこう。",`1000 − ${grams} = ${1000-grams} g`,50);
  }
  if (id === "blocks") {
    const width = r(2,5), height = r(2,4);
    const count=width*height;
    const wall=blockWall(width,height);
    if (scene===1) return build("この かべの 上から 1だんを とって、さらに 1こ とったよ。のこりは 何こ？",
      count-width-1,"こ",`1だんは ${width}こ。のこった ${height-1}だんから もう 1こ ひこう。`,`${width} × ${height-1} − 1 = ${count-width-1}こ`,1,wall);
    if (scene===2) return build(`この もようと おなじ タイルの かべを ${b}まい つくるよ。タイルは ぜんぶで 何こ？`,
      count*b,"こ",`かべ 1まいに ${width} × ${height} で ${count}こ。かべの 数を かけよう。`,`${count} × ${b} = ${count*b}こ`,count,wall);
    if (scene===3) return build(`この チョコを ぜんぶで ${height+c}だんに したいな。おなじように ならべると、あと 何こ いる？`,
      width*c,"こ",`いまは ${height}だん。あと ${c}だん いるよ。1だんに ${width}こ ならんでいるね。`,`${width} × ${c} = ${width*c}こ`,width,wall);
    return build(`つみきで かべを つくったよ。うしろに つみきは ないよ。あと ${b}こ たすと ぜんぶで なんこ？`,
      width*height+b,"こ",`1だんに ${width}こ。それが ${height}だん。あとから たすぶんも わすれずにね。`,
      `${width} × ${height} ＋ ${b} = ${width*height+b}こ`,1,blockWall(width,height));
  }
  if (id === "challenge") {
    if (scene===2) return build(`バスに ${a}人 のっていたよ。何人か おりて、${c}人 のると ${a-b+c}人に なったよ。何人 おりた？`,
      b,"人",`あとで のった ${c}人を ひくと ${a-b}人。はじめと くらべよう。`,`${a-b+c} − ${c} = ${a-b}、${a} − ${a-b} = ${b}人`);
    if (scene===3) return build(`${b}人の 子に あめを ${c}こずつ あげたいな。${b*c-b+1}こ あるよ。あと 何こ ひつよう？`,
      b-1,"こ",`まず ${b}人ぶんの 数を 出そう。そこから もっている 数を ひこう。`,`${c} × ${b} = ${b*c}、${b*c} − ${b*c-b+1} = ${b-1}こ`);
    if (scene===4) return build(`1本 ${a} cm の ひもを ${b}本と、${c*10} cm の ひもを 1本 切りとったよ。もとの 5 m の ひもは あと 何 cm？`,
      500-a*b-c*10," cm","5 m は 500 cm。切った 長さを ぜんぶ たしてから ひこう。",`500 − (${a*b} + ${c*10}) = ${500-a*b-c*10} cm`,10);
    if (scene===5) return build(`${b*c+a}この みかんから ${a}こを うったよ。のこりを ${b}この はこに おなじ 数ずつ 入れると、1はこに 何こ？`,
      c,"こ",`うったぶんを ひくと ${b*c}こ。これを はこの 数で わろう。`,`${b*c+a} − ${a} = ${b*c}、${b*c} ÷ ${b} = ${c}こ`);
    const [item, group] = alternate ? ["シール","チーム"] : ["クッキー","クラス"];
    return build(`${item}が 1ふくろに ${a}まい。 ${b}ふくろ あります。${b}${group}に ${c}まいずつ くばると、のこりは なんまい？`,
      (a-c)*b,"まい",`ぜんぶで ${a*b}まい。くばるのは ${c} × ${b} で ${c*b}まい。ぜんぶから ひこう。`,
      `${a} × ${b} − ${c} × ${b} = ${(a-c)*b}まい`,b);
  }
  if (scene>=2) {
    switch (id) {
      case "money":
        if (scene===2) return build(`1まい ${a*2}円の はがきを ${b}まい かって、1000円 はらったよ。おつりは？`,
          1000-a*2*b,"円","まず はがき ぜんぶの ねだんを 出そう。1000円から ひくと おつりだよ。",`${a*2} × ${b} = ${a*2*b}、1000 − ${a*2*b} = ${1000-a*2*b}円`,10);
        if (scene===3) return build(`100円玉が ${b}まい、10円玉が ${c}まい。${b*100+c*10+a}円の 本を かうには あと 何円 いる？`,
          a,"円",`もっているのは ${b*100}円と ${c*10}円。合わせてから 本の ねだんと くらべよう。`,`${b*100+c*10+a} − ${b*100+c*10} = ${a}円`,5);
        return build(`ノートと ${b*10}円の ペンで ${a*5+b*10}円。ノート 1さつは いくら？`,
          a*5,"円","合わせた ねだんから、わかっている ペンの ねだんを ひこう。",`${a*5+b*10} − ${b*10} = ${a*5}円`,10);
      case "subtract":
        if (scene===2) return build(`赤ぐみは ${a*10+b}てん、白ぐみは ${a*10-c}てん。赤ぐみは 何てん かっている？`,
          b+c,"てん",`白ぐみから ${a*10}てんまで あと ${c}てん。そこから 赤ぐみまで あと ${b}てんだよ。`,`${a*10+b} − ${a*10-c} = ${b+c}てん`);
        if (scene===3) return build(`カードを ${b}まい もらったら ${a+b}まいに なったよ。はじめは 何まい？`,
          a,"まい","もらう 前に もどそう。ふえたぶんを 今の 数から ひくよ。",`${a+b} − ${b} = ${a}まい`);
        return build(`${a*10}ページの 本を、きのう ${b*5}ページ、きょう ${c*4}ページ よんだよ。のこりは？`,
          a*10-b*5-c*4,"ページ","2日で よんだ ページを たして、ぜんぶから ひこう。",`${a*10} − (${b*5} + ${c*4}) = ${a*10-b*5-c*4}ページ`,10);
      case "multiply":
        if (scene===2) return build(`学校まで ${a*10} m。おなじ 道で 行って かえると、${b}日で 何 m 歩く？`,
          a*20*b," m",`行きと かえりで 1日に ${a*20} m。日数を かけよう。`,`${a*20} × ${b} = ${a*20*b} m`,100);
        if (scene===3) return build(`うさぎの えさは 1日に ${a} g。犬は その ${b}ばい 食べるよ。犬の 1日ぶんは？`,
          a*b," g",`${b}ばいは ${a} g が ${b}つぶん という いみだよ。`,`${a} × ${b} = ${a*b} g`,5);
        return build(`${a}人の クラスが ${b}クラス。1人に 色紙を 2まいずつ くばるよ。ぜんぶで 何まい？`,
          a*b*2,"まい",`1クラスに ${a*2}まい いるね。クラスの 数を かけよう。`,`${a*2} × ${b} = ${a*b*2}まい`,10);
      case "divide": {
        const rest=r(1,b-1), n=b*c+rest;
        if (scene===2) return build(`${n}この どんぐりを ${b}人で おなじ 数ずつ、できるだけ 多く わけます。何こ あまる？`,
          rest,"こ",`${b}のだんで ${n}を こえない いちばん 大きな 数は ${b*c}。わけた あとの 数を もとめよう。`,`${n} − ${b} × ${c} = ${rest}こ`);
        if (scene===3) return build(`${n}人が 車に のるよ。1だいに ${b}人まで のれます。いちばん 少なくて 何だい いる？`,
          c+1,"だい",`${c}だいに ${b*c}人 のれるけど、まだ ${rest}人 いるよ。もう 1だい いるね。`,`${n} ÷ ${b} = ${c} あまり ${rest}、${c} + 1 = ${c+1}だい`);
        return build(`長い テープは ${b*c} cm。短い テープは ${b} cm。長い ほうは 短い ほうの 何ばい？`,
          c,"ばい",`${b} cm が いくつぶんで ${b*c} cmに なるかな？`,`${b*c} ÷ ${b} = ${c}ばい`);
      }
      case "length":
        if (scene===2) return build(`えんぴつは ${b+6} cm ${c} mm。ぜんぶで 何 mm？`,
          (b+6)*10+c," mm","1 cm は 10 mm。cm を mm に かえて、のこりの mm を たすよ。",`${b+6} × 10 + ${c} = ${(b+6)*10+c} mm`,10);
        if (scene===3) return build(`1しゅう ${a*10} m の コースを ${b}しゅう 走ったよ。ぜんぶで 何 m？`,
          a*10*b," m","1しゅうの 長さが 何こぶんか かんがえよう。",`${a*10} × ${b} = ${a*10*b} m`,100);
        return build(`ゴールまで 1 km。${a*10} m 走って、さらに ${b*50} m 走ったよ。あと 何 m？`,
          1000-a*10-b*50," m","1 km は 1000 m。もう 走った 長さを たして、1000 m から ひこう。",`1000 − (${a*10} + ${b*50}) = ${1000-a*10-b*50} m`,10);
      case "measure":
        if (scene===2) return build(`1 L の 水とうに おちゃが ${b} dL 入っています。あと 何 mL 入る？`,
          1000-b*100," mL","1 L は 1000 mL、1 dL は 100 mL。入っているぶんを ひこう。",`1000 − ${b*100} = ${1000-b*100} mL`,100);
        return build(`1ぱい ${a*5} mL の スープを ${b}人に 1ぱいずつ よそうよ。何 mL いる？`,
          a*5*b," mL","1人ぶんの かさに 人数を かけよう。",`${a*5} × ${b} = ${a*5*b} mL`,10);
    }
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
      if (scene===2) {
        const end=r(1,29), start=r(31,59), minutes=60-start+end;
        return build(`えんそくで とけいの じこくに 出て、${clockLabel(c+1,end)}に ついたよ。何分 かかった？`,
          minutes,"分",`${c+1}時まで ${60-start}分。そこから あと ${end}分だよ。`,`60 − ${start} + ${end} = ${minutes}分`,5,clockFaceSvg(c,start));
      }
      if (scene===3) return build("午後の サッカーの れんしゅうが はじまるよ。とけいの じこくを 24時間の 言い方に すると？",
        c+12,`時${a}分`,"午後1時は 13時。午後の 時に 12 を たして、分は そのままだよ。",`${c} + 12 = ${c+12}、${c+12}時${a}分`,1,clockFaceSvg(c,a));
      if (scene===4) {
        const seconds=r(12,55);
        return build(`${c}時${a}分0秒に スタートして、とけいの じこくに ゴールしたよ。何秒 かかった？`,
          seconds,"秒","いちばん ほそい 赤い はりが 秒だよ。すうじ 1つぶんは 5秒だね。",`5 × ${Math.floor(seconds/5)} + ${seconds%5} = ${seconds}秒`,1,clockFaceSvg(c,a,seconds));
      }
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
      if (scene>=2 && decimal) {
        const x=r(11,45), y=r(2,9), show=v=>(v/10).toFixed(1);
        const result=scene===2?x:scene===3?x-y:x+y;
        const options=shuffle([result,result+1,result-1,result+10].map(v=>show(v)+" m"));
        const prompt=scene===2 ? `1本 0.1 m の ストローを ${x}本 すきまなく つないだよ。何 m に なる？`
          : scene===3 ? `長い ひもは ${show(x)} m、短い ひもは ${show(y)} m。長さの ちがいは 何 m？`
          : `花だんの はしから ${show(x)} m 歩いて、あと ${show(y)} m で もう 一つの はしだよ。花だんの 長さは 何 m？`;
        const formula=scene===2 ? `0.1 m が ${x}こで ${show(x)} m` : `${show(x)} ${scene===3?"−":"+"} ${show(y)} = ${show(result)} m`;
        return {key,prompt,answer:show(result)+" m",choices:options,formula,
          hint:scene===2 ? `10本で 1 m。10本の まとまりが ${Math.floor(x/10)}つ、のこりは ${x%10}本だよ。`
            : `0.1 m が いくつぶんかな？ ${x}こ${scene===3?"から":"に"} ${y}こ ${scene===3?"ひく":"たす"}と ${result}こぶんだよ。`};
      }
      if (scene>=2) {
        const count=r(1,d-1);
        const result=scene===2?d-count:scene===3?count:count+1;
        const unit=scene===2?"こ":scene===3?" m":" L";
        const show=v=>v+"/"+d+unit;
        const pool=Array.from({length:d},(_,i)=>i+1).filter(x=>x!==result);
        const prompt=scene===2 ? `ケーキ 1こを おなじ 大きさに ${d}こに 切って、${count}切れ 食べたよ。のこりは ケーキ 何こぶん？`
          : scene===3 ? `1 m の 紙テープを おなじ 長さに ${d}本に 切ったよ。${count}本 つなぐと 何 m？`
          : `かびんに 水が ${show(count)} あります。さらに 1/${d} L 入れたら 何 L？`;
        return {key,prompt,answer:show(result),choices:shuffle([result,...shuffle(pool).slice(0,3)].map(show)),
          formula:scene===2 ? `${d} − ${count} = ${result}切れ、${show(result)}` : scene===3 ? `1/${d} m が ${count}こで ${show(result)}` : `${show(count)} + 1/${d} L = ${show(result)}`,
          hint:`ひとつぶんは ${show(1)}。${scene===2?"のこった ぶんを 数える":"ぜんぶ 合わせる"}と ${result}こぶんだよ。`};
      }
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
      if (scene>=2) {
        const names=[["あさ","ひる","よる"],["月よう","火よう","水よう"],["いぬ","ねこ","とり"]][scene-2];
        const values=[b,c,r(2,9)];
        const unit=["こ","さつ","人"][scene-2];
        const visual=names.map((name,i)=>`<div class="fruit-row">${name}<span style="width:${values[i]*6}%"></span>${values[i]}${unit}</div>`).join("");
        const sum=b+c+values[2];
        if (scene===2) return build("パンやさんで うれた パンの 数だよ。1日に 何こ うれた？",
          sum,unit,"あさ、ひる、よるの 3つを たそう。",`${values.join(" + ")} = ${sum}こ`,1,visual);
        if (scene===3) return build("クラスで かりた 本の 数だよ。月ようと 水ようを 合わせて 何さつ？",
          b+values[2],unit,"月ようと 水ようは いちばん 上と 下だね。火ようは 入れないよ。",`${b} + ${values[2]} = ${b+values[2]}さつ`,1,visual);
        return build(`${sum+b}人の クラスで すきな どうぶつを 1つずつ きいたよ。この 3つ いがいを えらんだのは 何人？`,
          b,unit,`グラフの 3つを たすと ${sum}人。クラスの 人数から ひこう。`,`${sum+b} − (${values.join(" + ")}) = ${b}人`,1,visual);
      }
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
