// Virtual clock: the real games run on film time, so every frame is exact and nothing is dropped.
(()=>{let vt=0,id=1,seed=SEED;const T=new Map();let R=[];const base=1798490000000;
Math.random=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
performance.now=()=>vt;Date.now=()=>base+vt;
window.setTimeout=(f,ms,...a)=>{T.set(id,{f,t:vt+Math.max(0,+ms||0),a});return id++};window.setInterval=(f,ms,...a)=>{T.set(id,{f,t:vt+ms,i:Math.max(1,ms),a});return id++};
window.clearTimeout=window.clearInterval=i=>{T.delete(i)};window.requestAnimationFrame=f=>{R.push([id,f]);return id++};window.cancelAnimationFrame=i=>{R=R.filter(r=>r[0]!==i)};
const node=()=>new Proxy(function(){},{get:(o,k)=>k==='getChannelData'?()=>new Float32Array(8):k===Symbol.toPrimitive?()=>0:k==='then'?undefined:node(),set:()=>true,apply:()=>node()});
window.AudioContext=window.webkitAudioContext=function(){return new Proxy({},{get:(o,k)=>k==='currentTime'?vt/1000:k==='sampleRate'?8:k==='state'?'running':k in o?o[k]:(()=>node()),set:(o,k,v)=>{o[k]=v;return true}})};
const anim=()=>{for(const a of document.getAnimations()){if(a._d)continue;if(a._b===undefined){a._b=vt;a.pause()}const e=a.effect.getComputedTiming().endTime,c=vt-a._b;if(c>=e){a._d=1;try{a.finish()}catch(x){}}else a.currentTime=c}};
window.__step=dt=>{const end=vt+dt;for(;;){let b=null,bi;for(const[i,t]of T)if(t.t<=end&&(!b||t.t<b.t)){b=t;bi=i}if(!b)break;vt=Math.max(vt,b.t);if(b.i)b.t+=b.i;else T.delete(bi);b.f(...b.a)}
 vt=end;const q=R;R=[];for(const[,f]of q)f(vt);anim()};
window.__vt=()=>vt;window.__adv=(ms)=>{const n=Math.max(1,Math.round(ms/(1000/60)));for(let i=0;i<n;i++)__step(ms/n)};
try{localStorage.setItem('rp-lang','en');localStorage.setItem('hooporia-sound','on');localStorage.setItem('hooporia-infinity-settings','{"n":20,"speed":2,"dir":1}');localStorage.setItem('hooporia-pulse-bpm','120')}catch(e){}
window.__film=(o)=>{let b=document.getElementById('__blk');if(!b){b=document.createElement('div');b.id='__blk';b.style.cssText='position:fixed;inset:0;background:#000;z-index:2147483647;pointer-events:none';document.body.appendChild(b)}b.style.opacity=o};
})();
