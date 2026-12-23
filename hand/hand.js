/* Turn the flying men with a hand in front of the camera. Loaded only when the visitor asks for it.
   Everything runs in this browser: the picture is read frame by frame and never stored or sent */
import {FilesetResolver,HandLandmarker} from './vision_bundle.mjs';
let tracker=null;
async function ready(){
  if(tracker)return tracker;const here=new URL('.',import.meta.url).href.replace(/\/$/,'');
  return tracker=await HandLandmarker.createFromOptions({wasmLoaderPath:here+'/vision_wasm_internal.js',wasmBinaryPath:here+'/vision_wasm_internal.wasm'},
    {baseOptions:{modelAssetPath:here+'/hand_landmarker.task',delegate:'CPU'},runningMode:'VIDEO',numHands:1,minHandDetectionConfidence:.5,minTrackingConfidence:.5});
}
/* camera: a promise of the stream, and v: the hidden video that shows it; both begun inside the visitor's press, as Safari requires. on: grab(), move(radians), drop(), say(state) */
export async function follow(camera,v,on){
  let stream,live=true;
  function stop(){live=false;if(stream)stream.getTracks().forEach(t=>t.stop());v.srcObject=null;v.remove();on.drop()}
  try{const both=await Promise.all([camera,ready()]);stream=both[0]}catch(e){camera.then(s=>s.getTracks().forEach(t=>t.stop()),()=>{});throw e}
  if(on.gone())return stop(),stop;
  v.srcObject=stream;v.play().catch(()=>{});stream.getTracks().forEach(t=>t.addEventListener('ended',()=>{if(live)on.end()}));
  let seen=-1,was=null,lost=0,stamp=0;on.say('look');
  const far=(a,b,k)=>Math.hypot((a.x-b.x)*k,a.y-b.y);
  (function look(){
    if(!live)return;requestAnimationFrame(look);if(v.readyState<2||v.currentTime===seen)return;seen=v.currentTime;
    const now=performance.now();stamp=Math.max(stamp+1,Math.round(now));const l=tracker.detectForVideo(v,stamp).landmarks[0],k=v.videoWidth/v.videoHeight;on.cost(performance.now()-now);
    /* an open hand holds them; closing it, or taking it away, lets go */
    const open=l&&[8,12,16,20].filter(i=>far(l[i],l[0],k)>far(l[i-2],l[0],k)*1.08).length>=3;
    if(!open){if(was&&++lost>4){was=null;on.drop();on.say('look')}return}
    lost=0;const x=(1-(l[0].x+l[5].x+l[17].x)/3)*k,a=Math.atan2(l[9].y-l[0].y,(l[0].x-l[9].x)*k);           /* mirrored, so it moves the way you do */
    if(!was||Math.abs(x-was.x)>.45){if(!was){on.grab();on.say('hold')}was={x,a,t:now};return}
    let da=a-was.a;da-=6.28319*Math.round(da/6.28319);const dx=x-was.x,dt=Math.max(.008,(now-was.t)/1000);
    /* steady against trembling: small changes are followed slowly, large ones at once */
    const sa=da*(.3+.7*Math.min(1,Math.abs(da)/.09)),sx=dx*(.3+.7*Math.min(1,Math.abs(dx)/.04));was={x:was.x+sx,a:was.a+sa,t:now};
    const d=sa*1.6+sx*3.2,calm=.1*dt;if(Math.abs(d)>calm)on.move(d-Math.sign(d)*calm);
  })();
  return stop;
}
