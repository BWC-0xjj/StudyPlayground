"use strict";

const rankData = {
  first: ["あおい","あかい","きいろの","みどりの","しろい","きんの","ぎんの","にじの","そらの","うみの","ほしの","つきの","げんきな","すてきな","ひかる","はやい"],
  last: ["ロケット","ひこうき","バス","でんしゃ","ヨット","ピアノ","リボン","ボール","ぼうし","ひまわり","さくら","チューリップ","メロン","いちご","りんご","みかん"],
  name(n) { return this.first[Math.floor(n/this.last.length)] + this.last[n%this.last.length]; },
  week(now = Date.now()) {
    const d = new Date(now + 9*3600000);
    d.setUTCDate(d.getUTCDate() - (d.getUTCDay()+6)%7);
    return Array.from({length:7},(_,i)=>new Date(d.getTime()+86400000*i).toISOString().slice(0,10));
  }
};
if (typeof module !== "undefined") module.exports = rankData;
