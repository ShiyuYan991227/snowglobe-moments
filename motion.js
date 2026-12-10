// Detect an intentional back-and-forth gesture, not a single bump or slow tilt.
(function(root){
  function createShakeDetector(){
    let gravity=null,lastSample=-Infinity,peak=null,count=0,lastTrigger=-Infinity;
    return {
      reset(){gravity=null;lastSample=-Infinity;peak=null;count=0;lastTrigger=-Infinity},
      push(event,now){
        if(!Number.isFinite(now)||now-lastSample<20)return false;
        const valid=a=>a&&['x','y','z'].every(k=>Number.isFinite(a[k]));
        const linear=valid(event.acceleration),raw=linear?event.acceleration:event.accelerationIncludingGravity;
        if(!valid(raw))return false;
        const dt=Number.isFinite(lastSample)?now-lastSample:30;lastSample=now;
        let v=[raw.x,raw.y,raw.z];
        if(!linear){
          if(!gravity){gravity=v.slice();return false}
          const retain=Math.exp(-Math.min(dt,250)/220);
          gravity=gravity.map((g,i)=>g*retain+v[i]*(1-retain));
          v=v.map((x,i)=>x-gravity[i]);
        }
        if(now-lastTrigger<3500)return false;
        const magnitude=Math.hypot(...v);
        if(magnitude<10.5)return false;
        const direction=v.map(x=>x/magnitude);
        if(!peak||now-peak.at>550){peak={at:now,direction};count=1;return false}
        const opposite=direction.reduce((sum,x,i)=>sum+x*peak.direction[i],0)<-.35;
        if(now-peak.at<90||!opposite)return false;
        peak={at:now,direction};count++;
        if(count<3)return false;
        lastTrigger=now;peak=null;count=0;return true;
      }
    };
  }
  if(typeof module==='object'&&module.exports)module.exports={createShakeDetector};
  else root.createShakeDetector=createShakeDetector;
})(typeof window==='undefined'?globalThis:window);
