"use strict";

(() => {
  const byId = id => document.getElementById(id);
  const status = byId("rankStatus"), join = byId("joinRanking"), form = byId("aliasForm");
  const endpoint = location.origin === "https://bwc-0xjj.github.io" ? byId("ranking").dataset.endpoint : "";
  const key = "study-rank-profile-v1";
  let profile;
  try {
    profile = JSON.parse(localStorage.getItem(key));
    if (!profile) {
      const bytes = crypto.getRandomValues(new Uint8Array(32));
      const device = Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");
      profile = {device, alias:bytes[0], joined:false};
      localStorage.setItem(key,JSON.stringify(profile));
    }
  } catch {
    status.textContent = "このブラウザでは きろくを のこせません。";
    byId("editAlias").hidden = true;
    return;
  }

  const [a,b] = form.querySelectorAll("select");
  rankData.first.forEach(word=>a.add(new Option(word)));
  rankData.last.forEach(word=>b.add(new Option(word)));
  let pending = false, again = false, displayedWeek;
  function render() {
    const week = rankData.week();
    const points = week.reduce((sum,day)=>sum + (progress.daily[day] && progress.daily[day].count || 0),0);
    if (displayedWeek !== week[0]) byId("rankList").textContent="";
    displayedWeek=week[0];
    const shortDate=day=>day.slice(5).replace("-","/");
    byId("rankDates").textContent=shortDate(week[0])+" ～ "+shortDate(week[6]);
    byId("rankPoints").textContent="せいかい "+points+" もん";
    byId("rankAlias").textContent=rankData.name(profile.alias);
    join.hidden=!endpoint;
    join.textContent=profile.joined?"ランキングからぬける":"さんかする";
    return {week:week[0],points};
  }
  function rows(list) {
    const ol=byId("rankList");
    ol.textContent="";
    for (const row of list) {
      const li=document.createElement("li");
      li.dataset.rank=row.rank;
      if (row.mine) li.className="mine";
      for (const [tag,value] of [["span",row.rank+"い"],["strong",rankData.name(row.alias)+(row.mine?"（じぶん）":"")],["b",row.points+"もん"]]) {
        const field=document.createElement(tag);
        field.textContent=value;
        li.appendChild(field);
      }
      ol.appendChild(li);
    }
  }
  async function sync() {
    const stats=render();
    if (!endpoint) {
      status.textContent="このブラウザだけの きろくです。";
      return;
    }
    if (pending) { again=true; return; }
    pending=true;
    const leaving=profile.leaving;
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),8000);
    try {
      const request=profile.joined || leaving ? {
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify(leaving ? {device:profile.device,leave:true} :
          {device:profile.device,alias:profile.alias,...stats})
      } : {};
      const response=await fetch(endpoint,{...request,cache:"no-store",signal:controller.signal});
      if (!response.ok) throw Error("sync");
      const result=await response.json();
      if (leaving) {
        delete profile.leaving;
        localStorage.setItem(key,JSON.stringify(profile));
      }
      if (again) return;
      rows(result.rows);
      status.textContent=profile.joined?"こんしゅうも がんばろう！":"さんかすると なまえと せいかいの かずが みんなに みえるよ。";
    } catch {
      status.textContent=profile.leaving?"まだ ぬけていません。つながったら やりなおします。":"つながりません。あとで また ためします。";
    } finally {
      clearTimeout(timeout);
      pending=false;
      if (again) { again=false; sync(); }
    }
  }
  byId("editAlias").onclick=()=>{
    a.selectedIndex=Math.floor(profile.alias/rankData.last.length);
    b.selectedIndex=profile.alias%rankData.last.length;
    form.hidden=!form.hidden;
    byId("editAlias").setAttribute("aria-expanded",String(!form.hidden));
  };
  form.onsubmit=e=>{
    e.preventDefault();
    profile.alias=a.selectedIndex*rankData.last.length+b.selectedIndex;
    localStorage.setItem(key,JSON.stringify(profile));
    form.hidden=true;
    byId("editAlias").setAttribute("aria-expanded","false");
    sync();
  };
  join.onclick=()=>{
    profile.joined=!profile.joined;
    profile.leaving=!profile.joined;
    localStorage.setItem(key,JSON.stringify(profile));
    if (!profile.joined) rows([]);
    sync();
  };
  document.addEventListener("study-correct",sync);
  window.addEventListener("storage",event=>{
    if (event.key!==key || !event.newValue) return;
    profile=JSON.parse(event.newValue);
    render();
    if (!profile.joined) rows([]);
    if (!profile.leaving) sync();
  });
  window.addEventListener("online",sync);
  document.addEventListener("visibilitychange",()=>{if (!document.hidden) sync();});
  setInterval(()=>{if (!document.hidden) sync();},60000);
  sync();
})();
