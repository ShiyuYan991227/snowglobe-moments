// A media element plays the bundled music; Web Audio is reserved for short effects.
(()=>{
  let context,player,onChange=()=>{},pending=false;
  function report(playing,error=''){onChange({playing,error})}
  function music(){
    if(!player){
      player=new Audio('winter-music.wav?v=1');player.id='bgMusic';player.hidden=true;document.body.appendChild(player);player.loop=true;player.preload='none';player.volume=.65;player.setAttribute('playsinline','');
      player.addEventListener('playing',()=>report(true));
      player.addEventListener('pause',()=>report(false));
      player.addEventListener('error',()=>report(false,'音乐加载失败，请刷新后重试。'));
    }
    return player;
  }
  function init(){
    if(!context||context.state==='closed')context=new(window.AudioContext||window.webkitAudioContext)();
    return context;
  }
  async function unlock(){try{const c=init();if(c.state!=='running')await c.resume();return c.state==='running'}catch{return false}}
  async function toggle(){
    if(pending)return !music().paused;
    const p=music();if(!p.paused){p.pause();return false}
    pending=true;let timeout;
    try{
      // Call play directly inside the user's click, then confirm it really started.
      const start=p.play();
      await Promise.race([start,new Promise((_,reject)=>{timeout=setTimeout(()=>reject(new Error('playback-timeout')),8000)})]);
      if(p.paused)throw new Error('playback-paused');report(true);return true;
    }catch(error){p.pause();report(false,error.name==='NotAllowedError'?'浏览器未允许播放，请再点一次音乐，或用系统浏览器打开。':'音乐未能播放，请检查媒体音量后重试。');return false}
    finally{clearTimeout(timeout);pending=false}
  }
  async function flip(){
    try{
      if(!await unlock())return;
      const buffer=context.createBuffer(1,context.sampleRate*1.1,context.sampleRate),data=buffer.getChannelData(0);let smooth=0;
      for(let i=0;i<data.length;i++){smooth=.94*smooth+.06*(Math.random()*2-1);data[i]=smooth*3}
      const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();source.buffer=buffer;filter.type='bandpass';filter.frequency.value=1800;filter.Q.value=.45;
      const t=context.currentTime;gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.3,t+.15);gain.gain.exponentialRampToValueAtTime(.001,t+1.05);source.connect(filter);filter.connect(gain);gain.connect(context.destination);source.start();source.stop(t+1.1);
    }catch{}
  }
  window.snowAudio={toggle,flip,unlock,subscribe(listener){onChange=listener}};
})();
