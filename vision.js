/* Vision note: the circle and square are drawn around the figure as the visitor scrolls */
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var box=null;
  function init(){
    var s=document.querySelector('.vision svg');if(!s||s.closest('x-dc'))return setTimeout(init,80);if(s===box)return;box=s;
    var L=[].slice.call(s.querySelectorAll('[pathLength]')),x,run=false,last=0,fig=null,clock=0;
    windFigure('/art/vision-figure.webp','/art/vision-mask.webp',1.275).then(function(f){if(!f.live)return;fig=f;f.el.setAttribute('aria-hidden','true');s.parentNode.appendChild(f.el);s.querySelector('image').style.display='none';go()});
    function near(){var r=s.getBoundingClientRect();return r.bottom>-60&&r.top<innerHeight+60}
    function where(){var r=s.getBoundingClientRect(),t=((innerHeight-r.top)/(innerHeight+r.height)-.14)/.34;return Math.min(1,Math.max(0,t))}
    function draw(){L.forEach(function(e,i){var t=Math.min(1,Math.max(0,x*1.3-i*.15));t=t*t*(3-2*t);e.style.strokeDasharray=t>=1?'none':t+' 2';e.style.opacity=t?1:0});s.dataset.p=x.toFixed(3)}
    function frame(now){var dt=Math.min(.05,Math.max(0,now-last)/1000),to=where();last=now;x+=(to-x)*(1-Math.exp(-dt*4.5));if(Math.abs(to-x)<.0006)x=to;draw();if(fig){clock+=dt;fig.draw(clock)}if(s.isConnected&&near()&&(x!==to||(fig&&fig.live)))requestAnimationFrame(frame);else run=false}
    function go(){if(!s.isConnected){removeEventListener('scroll',go);box=null;return init()}if(run||!near())return;run=true;last=performance.now();requestAnimationFrame(frame)}
    x=where();draw();addEventListener('scroll',go,{passive:true});addEventListener('resize',go);
  }
  init();
})();
