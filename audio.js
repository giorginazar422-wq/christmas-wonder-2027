(function attachAudio() {
  if(!document.querySelector("[data-scene-counter]")) return requestAnimationFrame(attachAudio);
  const button = document.createElement('button');
  button.style.cssText='position:fixed;right:max(12px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));z-index:30;color:#f4d593;background:#180b09aa;border:1px solid #f4d59388;border-radius:50%;width:44px;height:44px;display:grid;place-items:center;cursor:pointer';
  document.body.append(button);
  const cues=[[49,4],[49,4],[54,5],[60,5],[66,4],[71,5]];
  let ctx, data, music, effect, enabled=false, generation=0, timer;
  function draw(){
    button.title=enabled?'Mute sound':'Enable sound';
    button.setAttribute('aria-label',button.title);
    button.setAttribute('aria-pressed',String(enabled));
    button.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l6-5v16l-6-5H3Z"/><path d="'+(enabled?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 10l5 5m0-5-5 5')+'"/></svg>';
  }
  draw();
  function play(buffer,offset,duration,loop=false){
    const source=ctx.createBufferSource(), gain=ctx.createGain();
    source.buffer=buffer;
    gain.gain.value=loop?.42:.65;
    source.connect(gain).connect(ctx.destination);
    if(loop){source.loop=true;source.loopEnd=duration;source.start();}
    else source.start(0,offset,duration);
    return {source,gain};
  }
  function cue(){
    if(!enabled||!music) return;
    if(effect){
      effect.gain.gain.setTargetAtTime(0,ctx.currentTime,.04);
      effect.source.stop(ctx.currentTime+.2);
    }
    const index=Number(counter.textContent)-1;
    effect=play(music.source.buffer,...(cues[index]||cues[0]));
  }
  const counter=document.querySelector('[data-scene-counter]');
  new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(cue,180)}).observe(counter,{childList:true,characterData:true,subtree:true});
  button.onclick=async()=>{
    const id=++generation;
    enabled=!enabled;draw();clearTimeout(timer);
    if(!enabled){music?.source.stop();effect?.source.stop();music=effect=null;return}
    try{
      ctx??=new (window.AudioContext||window.webkitAudioContext)();
      await ctx.resume();
      data??=fetch('./winter-wonder.mp3').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b));
      const buffer=await data;
      if(enabled&&id===generation){music=play(buffer,0,48,true);cue()}
    }catch{data=null;enabled=false;draw()}
  };
  document.addEventListener('visibilitychange',()=>{if(ctx&&enabled) document.hidden?ctx.suspend():ctx.resume()});
})();
