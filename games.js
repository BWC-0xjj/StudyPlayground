import * as T from "./assets/build/three.module.min.js";
import {race} from "./rally.js?v=5";
import {studio} from "./studio.js?v=5";
import {skyPatrol} from "./patrol.js?v=2";

export function createGames() {
  const renderer = new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:"high-performance"});
  const canvas = renderer.domElement;
  const games = [race,studio,skyPatrol];
  const previews = games.map(game => {
    const view = game(1,true);
    renderer.setSize(800,500,false);
    view.resize(1.6);
    renderer.render(view.scene,view.camera);
    const url = canvas.toDataURL("image/jpeg",0.92);
    view.dispose();
    return url;
  });

  function play(stage,signal,index,level,finish) {
    const view = games[index](level,false);
    stage.append(canvas);
    const listen = (target,event,fn) => target.addEventListener(event,fn,{signal});
    const hud = (name,text="",type="div",parent=stage) => {
      const node = document.createElement(type);
      node.className = name;
      node.textContent = text;
      parent.append(node);
      return node;
    };
    let last, frame;
    function resize() {
      const {clientWidth:w,clientHeight:h} = stage;
      if (!w || !h) return;
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(1800000/(w*h))));
      renderer.setSize(w,h,false);
      view.resize(w/h);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    resize();
    view.start({canvas,listen,hud,finish});
    function animate(now) {
      const dt = Math.min(0.06,(now-(last || now))/1000);
      last = now;
      view.update(dt);
      if (signal.aborted) return;
      renderer.render(view.scene,view.camera);
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
    signal.addEventListener("abort",() => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      view.dispose();
    },{once:true});
  }
  return {previews,play,dispose() {
    renderer.dispose();
    renderer.forceContextLoss();
  }};
}
