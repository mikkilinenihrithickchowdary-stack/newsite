/* Turn the flying men with a hand in front of the camera. Loaded only when the visitor asks for it.
   Everything runs in this browser: the picture is read frame by frame and never stored or sent */
import {HandLandmarker} from './vision_bundle.mjs';
const here=new URL('.',import.meta.url).href,
  simd=WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11])),
  engine='vision_wasm_'+(simd?'':'nosimd_')+'internal';                                   /* older iPads need the second one */
let files=null,tracker=null;
/* both big files at once, telling how far along they are */
function fetchAll(say){
  let got=0;const all=(simd?9574032:9448638)+7819105;
  async function one(u){const r=await fetch(here+u);if(!r.ok)throw new Error('missing '+r.status);
    if(!r.body||!r.body.getReader)return new Uint8Array(await r.arrayBuffer());
    const rd=r.body.getReader(),bits=[];let n=0;for(;;){const {done,value}=await rd.read();if(done)break;bits.push(value);n+=value.length;got+=value.length;say(Math.min(99,Math.round(got/all*100)))}
    const o=new Uint8Array(n);let i=0;for(const b of bits){o.set(b,i);i+=b.length}return o}
  return Promise.all([one(engine+'.wasm'),one('hand_landmarker.task')]);
}
async function ready(say){
  if(tracker)return tracker;
  try{files=files||await fetchAll(say)}catch(e){files=null;throw e}
  const wasm=URL.createObjectURL(new Blob([files[0]],{type:'application/wasm'}));let err;
  /* the processor first; if this device refuses it, the graphics chip */
  for(const delegate of ['CPU','GPU'])try{
    return tracker=await HandLandmarker.createFromOptions({wasmLoaderPath:here+engine+'.js',wasmBinaryPath:wasm},
      {canvas:document.createElement('canvas'),baseOptions:{modelAssetBuffer:files[1].slice(),delegate},runningMode:'VIDEO',numHands:1,minHandDetectionConfidence:.4,minHandPresenceConfidence:.4,minTrackingConfidence:.4})
  }catch(e){err=e}
  throw err;
}
/* camera: a promise of the stream, and v: the small mirror that shows it; both begun inside the visitor's press, as Safari requires.
   on: tilt(-1 to 1), drop(), say(state), fail(why) */
export async function follow(camera,v,on){
  let stream,live=true;
  function stop(){live=false;if(stream)stream.getTracks().forEach(t=>t.stop());v.srcObject=null;v.remove();on.drop()}
  function fail(e){if(live){stop();on.fail(e)}}
  const load=ready(n=>on.say('load',n));load.catch(()=>{});
  stream=await camera;if(on.gone())return stop(),stop;
  v.srcObject=stream;v.play().catch(()=>{});on.say('load',0);stream.getTracks().forEach(t=>t.addEventListener('ended',()=>fail(new Error('camera ended'))));
  try{await load}catch(e){stop();throw e}
  if(on.gone())return stop(),stop;
  /* each frame is copied to a small plain canvas first: every browser can read that */
  const pad=document.createElement('canvas'),ink=pad.getContext('2d',{willReadFrequently:true}),far=(a,b,k)=>Math.hypot((a.x-b.x)*k,a.y-b.y);
  let seen=-1,was=null,lost=0,stamp=0,bad=0,fresh=performance.now();on.say('look');
  (function look(){
    if(!live)return;requestAnimationFrame(look);const now=performance.now();
    if(v.readyState<2||!v.videoWidth||v.currentTime===seen){if(now-fresh>1500&&v.paused)v.play().catch(()=>{});if(now-fresh>7000)fail(new Error('no picture '+v.readyState));return}
    if(now-stamp<24)return;seen=v.currentTime;fresh=now;stamp=Math.max(stamp+1,Math.round(now));
    const k=v.videoWidth/v.videoHeight,H=Math.round(Math.min(360,480/k)),W=Math.round(H*k);if(pad.width!==W||pad.height!==H){pad.width=W;pad.height=H}
    let l;try{ink.drawImage(v,0,0,W,H);l=tracker.detectForVideo(pad,stamp).landmarks[0];bad=0}catch(e){if(++bad>5){tracker=null;fail(e)}return}
    on.cost(performance.now()-now);
    /* an open hand holds them; closing it, or taking it away, lets go */
    const up=l?[8,12,16,20].filter(i=>far(l[i],l[0],k)>far(l[i-2],l[0],k)*1.03).length:0;
    if(up<(was?2:3)){if(was&&++lost>6){was=null;on.drop();on.say('look')}return}
    lost=0;const a=Math.atan2((l[0].x-l[9].x)*k,l[0].y-l[9].y),dt=Math.min(.2,(now-(was?was.t:now))/1000);   /* 0 is upright; mirrored, so right is your right */
    if(!was){was={a,t:now,level:Math.max(-.17,Math.min(.17,a))};on.say('hold')}
    was.a+=(a-was.a)*(1-Math.exp(-dt*7));was.t=now;
    /* level within a few degrees is rest; from there the tilt asks for more, gently at first */
    const tilt=was.a-was.level,m=Math.min(1,Math.max(0,(Math.abs(tilt)-.09)/.62));on.tilt(Math.sign(tilt)*m*m*(3-2*m));
  })();
  return stop;
}
