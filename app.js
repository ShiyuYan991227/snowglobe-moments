const $=id=>document.getElementById(id),canvas=$('snow'),ctx=canvas.getContext('2d');
let R=304,RY=304,CX=390,CY=335;let duration=0,elapsed=0,active=true,paused=false,angle=0,last=performance.now(),particles=Array.from({length:180},()=>particle(true)),sound=false,audio,flipping=false,timedSnow=[];
function format(t){return `${Math.floor(t/60).toString().padStart(2,'0')}:${Math.floor(t%60).toString().padStart(2,'0')}`}
function selectMode(seconds,button){duration=seconds;active=seconds===0;paused=false;elapsed=0;particles=seconds?[]:Array.from({length:180},()=>particle(true));timedSnow=[];$('fullscreen').hidden=false;document.body.dataset.timing=String(seconds>0);$('fullscreen').textContent=seconds?'⛶ 全屏计时':'⛶ 全屏赏雪';$('fullscreen').setAttribute('aria-label',seconds?'全屏计时':'全屏赏雪');$('pause').disabled=seconds!==0;$('pause').textContent='Ⅱ';document.querySelectorAll('.modes button').forEach(b=>{b.classList.toggle('selected',b===button);b.setAttribute('aria-pressed',String(b===button))});$('status').textContent=seconds?'摇一摇雪球，开始这段时间':'没有待办，只有一场雪';$('note').textContent=seconds?'再摇一次会重新计时 · 暂停让雪一起停留':'自由模式 · 雪会一直飘落，轻触可以摇晃';$('progress').style.width='0%';$('time').textContent=seconds?format(seconds):'∞';$('hint').textContent='轻触雪球，摇一场雪'}
document.querySelectorAll('[data-seconds]').forEach(b=>b.onclick=()=>{selectMode(Number(b.dataset.seconds),b);$('customRow').hidden=true});$('custom').onclick=()=>{$('customRow').hidden=!$('customRow').hidden;if(!$('customRow').hidden)$('minutes').focus()};$('apply').onclick=()=>{const n=Number($('minutes').value);if(!Number.isFinite(n)||n<1||n>180){$('minutes').setCustomValidity('请输入 1 到 180 分钟');$('minutes').reportValidity();return}$('minutes').setCustomValidity('');selectMode(Math.round(n*60),$('custom'));$('custom').textContent=n+' 分钟';$('customRow').hidden=true};
function particle(burst=false){let x=(Math.random()*2-1)*R*.92,y=burst?CY+(Math.random()*2-1)*Math.sqrt(R*R-x*x)*(RY/R)*.86:CY-Math.sqrt(R*R-x*x)*(RY/R)+8;return{x:CX+x,y,v:12+Math.random()*22,r:1+Math.random()*3.5,phase:Math.random()*6.28,alpha:.4+Math.random()*.55,settled:false,spin:Math.random()*6.28,flake:Math.random()<.12}}
function chime(){if(!sound)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();[784,1047,1319].forEach((f,i)=>{const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.22;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.07,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+1.5);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+1.6)})}catch{}}
let soundPending=false;
function renderSound(playing,error=''){sound=playing;$('sound').textContent=error?'♫ 点击重试':(playing?'♫ 音乐 · 开':'♫ 音乐 · 关');$('sound').setAttribute('aria-pressed',String(playing));$('sound').setAttribute('aria-label',playing?'暂停圣诞轻音乐':'播放圣诞轻音乐');$('audioNotice').textContent=error;$('audioNotice').hidden=!error}
window.snowAudio.subscribe(({playing,error})=>renderSound(playing,error));
$('sound').onclick=async()=>{if(soundPending)return;soundPending=true;$('sound').textContent='♫ 启动中';try{await window.snowAudio.toggle()}catch{renderSound(false,'音乐未能播放，请再次点击重试。')}finally{soundPending=false}};
$('globe').onclick=()=>{if(flipping)return;window.snowAudio.flip();flipping=true;active=false;paused=false;elapsed=0;particles=Array.from({length:260},()=>particle(true));timedSnow=[];$('art').style.transform=$('decorations').style.transform='none';$('globe').classList.add('shaking');$('pause').disabled=true;$('status').textContent='摇匀一场雪，准备开始';$('hint').textContent='轻轻晃一晃，再放正';if(duration)$('time').textContent=format(duration);setTimeout(()=>{$('globe').classList.remove('shaking');flipping=false;particles=duration?[]:Array.from({length:220},()=>particle(true));timedSnow=duration?Array.from({length:3200},()=>{const x=(Math.random()*2-1)*R*.94,edge=Math.sqrt(R*R-x*x)*(RY/R),depth=3+Math.random()*22;return{x:CX+x,top:CY-edge+depth,bottom:CY+edge-depth,release:Math.random()*Math.max(0,duration-48),flight:28+Math.random()*20,r:1.6+Math.random()*2.8,flake:Math.random()<.18,phase:Math.random()*6.28}}):[];elapsed=0;active=true;paused=false;$('pause').disabled=false;$('pause').textContent='Ⅱ';$('pause').setAttribute('aria-label','暂停');$('status').textContent=duration?'专注此刻，雪会陪着你':'什么也不做，也很好';$('hint').textContent=duration?'再摇一次，重新计时':'轻触雪球，再摇一场雪';last=performance.now();},2100)};
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'▷':'Ⅱ';$('pause').setAttribute('aria-label',paused?'继续':'暂停');$('status').textContent=paused?'暂停片刻，雪也在等你':(duration?'专注此刻，雪会陪着你':'什么也不做，也很好')};
function tick(now){const realDt=Math.max(0,(now-last)/1000),dt=Math.min(realDt,.05);last=now;ctx.clearRect(0,0,800,800);if(active&&!paused){elapsed+=realDt;const total=duration||Infinity,remaining=Math.max(0,total-elapsed);if(!duration&&Math.random()<dt*14){particles.push(particle());if(particles.length>2200){const i=particles.findIndex(p=>p.settled);if(i>=0)particles.splice(i,1)}}if(duration){$('time').textContent=format(Math.ceil(remaining));$('progress').style.width=Math.min(100,elapsed/total*100)+'%'}if(elapsed>=total){active=false;$('pause').disabled=true;$('status').textContent=duration?'这段时间完成了，慢慢来':'雪落定了，心也慢下来';$('hint').textContent='轻触雪球，再摇一场雪';if(duration)chime()}}
ctx.save();ctx.beginPath();ctx.ellipse(CX,CY,R,RY,0,0,Math.PI*2);ctx.clip();for(const p of timedSnow){const t=Math.max(0,Math.min(1,(elapsed-p.release)/p.flight));const drift=t>0&&t<1?Math.sin(t*9+p.phase)*5:0;const falling=t>0&&t<1,x=p.x+drift,y=p.top+(p.bottom-p.top)*t;ctx.globalAlpha=falling?.95:.8;ctx.fillStyle='#fff';if(p.flake&&falling){ctx.save();ctx.translate(x,y);ctx.rotate(p.phase+t*1.8);ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.shadowColor='rgba(64,110,146,.65)';ctx.shadowBlur=2;const size=p.r*2.8;for(let arm=0;arm<6;arm++){ctx.rotate(Math.PI/3);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,size);ctx.moveTo(-size*.25,size*.48);ctx.lineTo(0,size*.72);ctx.lineTo(size*.25,size*.48);ctx.stroke()}ctx.restore()}else{ctx.beginPath();ctx.arc(x,y,p.r,0,Math.PI*2);ctx.fill()}}for(const p of particles){if(!paused&&!p.settled){p.y+=p.v*dt;p.phase+=dt*.7;p.x+=Math.sin(p.phase)*dt*5;const dx=Math.max(-R+1,Math.min(R-1,p.x-CX));const bottom=CY+Math.sqrt(R*R-dx*dx)*(RY/R)-5;if(p.y>=bottom){p.y=bottom-Math.random()*7;p.settled=true}}
ctx.globalAlpha=p.alpha;ctx.fillStyle='#fff';ctx.strokeStyle='#fff';if(p.flake&&!p.settled){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.spin+p.phase*.1);ctx.lineWidth=.8;for(let a=0;a<3;a++){ctx.rotate(Math.PI/3);ctx.beginPath();ctx.moveTo(-p.r*2,0);ctx.lineTo(p.r*2,0);ctx.stroke()}ctx.restore()}else{ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}}ctx.restore();requestAnimationFrame(tick)}requestAnimationFrame(tick);
console.assert(format(1500)==='25:00'&&format(0)==='00:00','Timer formatting');

$('fullscreen').onclick=async()=>{if(document.fullscreenElement){await document.exitFullscreen();return}document.body.classList.add('immersive');try{await document.documentElement.requestFullscreen()}catch{}$('exitFull').focus()};function exitFull(){document.body.classList.remove('immersive');if(document.fullscreenElement)document.exitFullscreen();$('fullscreen').focus()}$('exitFull').onclick=exitFull;document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)document.body.classList.remove('immersive')});document.addEventListener('keydown',e=>{if(e.key==='Escape')document.body.classList.remove('immersive')});

$('pause').disabled=false;

const themes={cottage:{src:'globe.png',name:'暖灯小屋',cx:390,cy:335,rx:304,ry:304},santa:{src:'santa.png',name:'圣诞雪橇',cx:393,cy:334,rx:314,ry:300},town:{src:'town.png',name:'冬日乐园',cx:395,cy:333,rx:310,ry:300},ribbon:{src:'ribbon.png',name:'金色礼物',decorations:'M0 .77H1V1H0Z M.12 .23L.22 .07L.35 0L.51 .07L.66 0L.81 .08L.82 .2L.74 .36L.65 .32L.59 .22L.5 .18L.37 .25L.22 .34L.24 .25Z',cx:398,cy:389,rx:295,ry:240},village:{src:'village.png',name:'星光小镇',decorations:'M0 .72H1V1H0Z',cx:394,cy:310,rx:301,ry:278},snowman:{src:'snowman.png',name:'雪人来信',decorations:'M0 .70H1V1H0Z',cx:395,cy:310,rx:306,ry:278}};
function switchTheme(key){const theme=themes[key];if(!theme)return;const old={cx:CX,cy:CY,rx:R,ry:RY};for(const p of particles){p.x=theme.cx+(p.x-old.cx)*theme.rx/old.rx;p.y=theme.cy+(p.y-old.cy)*theme.ry/old.ry}for(const p of timedSnow){p.x=theme.cx+(p.x-old.cx)*theme.rx/old.rx;p.top=theme.cy+(p.top-old.cy)*theme.ry/old.ry;p.bottom=theme.cy+(p.bottom-old.cy)*theme.ry/old.ry}CX=theme.cx;CY=theme.cy;R=theme.rx;RY=theme.ry;$('art').src=$('decorations').src=theme.src;$('decorationPath').setAttribute('d',theme.decorations||'M0 .77H1V1H0Z');$('art').alt=theme.name+'水彩水晶球';$('art').style.transformOrigin=$('decorations').style.transformOrigin=`${CX/8}% ${CY/8}%`;document.querySelectorAll('[data-theme]').forEach(b=>{const selected=b.dataset.theme===key;b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected))})}
document.querySelectorAll('[data-theme]').forEach(b=>b.onclick=()=>switchTheme(b.dataset.theme));

document.querySelectorAll('[data-bg]').forEach(button=>button.onclick=()=>{document.body.dataset.background=button.dataset.bg;document.querySelectorAll('[data-bg]').forEach(b=>{const selected=b===button;b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected))});document.querySelector('meta[name="theme-color"]').content={day:'#e4eff5',night:'#18243e',sunset:'#f1c4a6',pink:'#efdaee'}[button.dataset.bg]});

let motionEnabled=false,motionPending=false,motionProbe,motionReset;
const shakeDetector=window.createShakeDetector();
function resetMotionLook(){clearTimeout(motionReset);$('globe').style.removeProperty('--motion-x');$('globe').style.removeProperty('--motion-y');$('globe').style.removeProperty('--motion-tilt')}
function motionHint(){if(!flipping&&(!duration||!active))$('hint').textContent=motionEnabled?(duration?'摇一摇手机，开始计时':'摇一摇手机，再看一场雪'):'轻触雪球，摇一场雪'}
function stopMotion(){window.removeEventListener('devicemotion',handleMotion);motionEnabled=false;clearTimeout(motionProbe);resetMotionLook();shakeDetector.reset();$('motion').setAttribute('aria-pressed','false')}
function handleMotion(event){
  if(!motionEnabled||document.hidden)return;
  const data=[event.acceleration,event.accelerationIncludingGravity].find(a=>a&&['x','y','z'].every(k=>Number.isFinite(a[k])));
  if(!data)return;
  clearTimeout(motionProbe);
  // A running or paused focus session must never be reset by physical movement.
  if(flipping||(duration>0&&active))return;
  const linear=event.acceleration;
  if(linear&&Number.isFinite(linear.x)&&Number.isFinite(linear.y)){
    const clamp=(v,n)=>Math.max(-n,Math.min(n,v));
    $('globe').style.setProperty('--motion-x',clamp(linear.x*.3,4)+'px');
    $('globe').style.setProperty('--motion-y',clamp(-linear.y*.2,3)+'px');
    $('globe').style.setProperty('--motion-tilt',clamp(linear.x*.2,3)+'deg');
    clearTimeout(motionReset);motionReset=setTimeout(resetMotionLook,180);
  }
  if(shakeDetector.push(event,performance.now())){resetMotionLook();$('globe').onclick()}
}
$('motion').onclick=async()=>{
  if(motionPending)return;
  if(motionEnabled){stopMotion();$('motion').textContent='开启摇一摇';$('motion').title='允许后，连续来回摇晃手机即可开始';motionHint();return}
  if(!window.isSecureContext||!window.DeviceMotionEvent){$('motion').textContent='感应不支持';$('motion').title='当前浏览器不支持运动感应，请点击雪球开始';motionHint();return}
  motionPending=true;
  window.snowAudio.unlock?.();
  try{
    if(typeof window.DeviceMotionEvent.requestPermission==='function'){
      const result=await window.DeviceMotionEvent.requestPermission();
      if(result!=='granted'){$('motion').textContent='感应未授权';$('motion').title='请允许动作与方向访问；也可以点击雪球开始';return}
    }
    motionEnabled=true;shakeDetector.reset();
    window.addEventListener('devicemotion',handleMotion,{passive:true});
    $('motion').textContent='摇一摇 · 开';$('motion').setAttribute('aria-pressed','true');
    $('motion').title='连续来回摇晃手机开始；计时中不会因摇晃重置。点击关闭感应';motionHint();
    motionProbe=setTimeout(()=>{if(document.hidden)return;stopMotion();$('motion').textContent='无感应 · 重试';$('motion').title='没有收到手机运动数据，可换手机浏览器重试，或点击雪球开始';motionHint()},5000);
  }catch{stopMotion();$('motion').textContent='感应不可用';$('motion').title='浏览器没有允许运动感应，仍可点击雪球开始';motionHint()}
  finally{motionPending=false}
};
document.addEventListener('visibilitychange',()=>{shakeDetector.reset();resetMotionLook()});
