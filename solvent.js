/* Buttons: the surface dissolves from where you touch it and a shore shows through:
   a man in blue crouches and comes back in red. Leaving runs it backwards */
(function(){
  var SEL='.btn',BONE=[239,230,210],still=matchMedia('(prefers-reduced-motion:reduce)'),live=new WeakMap(),pic=new Image(),ready=false,FW=516,FH=110,N=24;
  pic.onload=function(){ready=true};pic.src='/art/reveal-shore.webp';

  /* smooth value noise, 0 to 1 */
  function rnd(i,j){var n=Math.sin(i*127.1+j*311.7)*43758.5453;return n-Math.floor(n)}
  function noise(x,y){var i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);
    var a=rnd(i,j),b=rnd(i+1,j),c=rnd(i,j+1),d=rnd(i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
  function step(a,b,x){x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}

  function build(el,px,py){
    var r=el.getBoundingClientRect(),k=Math.min(2,Math.max(1,window.devicePixelRatio||1)),W=Math.round(r.width*k),H=Math.round(r.height*k),cs=getComputedStyle(el);
    var c=document.createElement('canvas');c.width=W;c.height=H;c.setAttribute('aria-hidden','true');
    c.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none';
    var g=c.getContext('2d',{willReadFrequently:true});
    /* the label again, in cream, letter by letter exactly over the real one */
    g.fillStyle='rgb('+BONE+')';g.font=cs.fontWeight+' '+parseFloat(cs.fontSize)*k+'px '+cs.fontFamily;
    var up=g.measureText('H').fontBoundingBoxAscent,walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),t,q=document.createRange();
    while(t=walk.nextNode())for(var i=0;i<t.length;i++){if(!t.data[i].trim())continue;q.setStart(t,i);q.setEnd(t,i+1);var b=q.getBoundingClientRect();
      g.fillText(cs.textTransform=='uppercase'?t.data[i].toUpperCase():t.data[i],(b.left-r.left)*k,(b.top-r.top)*k+up)}
    var label=document.createElement('canvas');label.width=W;label.height=H;label.getContext('2d').drawImage(c,0,0);var out=g.createImageData(W,H),D=new Float32Array(W*H),far=0,seed=Math.random()*90;
    g.clearRect(0,0,W,H);
    /* how far the liquid has to travel to reach each pixel: distance, bent by noise into fingers and pools */
    for(var y=0;y<H;y++)for(var x=0;x<W;x++){var X=x/k,Y=y/k,d=Math.hypot(X-px,(Y-py)*1.15);
      d+=((noise(X/26+seed,Y/20)-.5)*46+(noise(X/9+seed,Y/8)-.5)*17+(noise(X/2.6,Y/2.6+seed)-.5)*5)*Math.min(1,d/22);
      if(d<0)d=0;D[y*W+x]=d;if(d>far)far=d}
    var paint=(cs.backgroundColor.match(/[\d.]+/g)||[18,16,14]).map(Number);
    if(cs.position=='static')el.style.position='relative';
    el.appendChild(c);
    return {c:c,g:g,label:label,k:k,f:0,shown:-1,art:null,out:out,D:D,far:far+30,bg:paint,p:0,to:0,run:false};
  }

  /* one frame of the shore: he stands in the clear space to the right of the words */
  function scene(o){var n=Math.round(o.f);if(n===o.shown)return;o.shown=n;var W=o.c.width,H=o.c.height,s=Math.max(H/FH,W/(FW-6)),w=FW*s,h=FH*s,x=W-w+Math.max(0,(FW-483)*s-11*o.k);
    if(x>0)x=0;o.g.globalCompositeOperation='copy';o.g.drawImage(pic,(n%4)*FW,Math.floor(n/4)*FH,FW,FH,x,(H-h)*.62,w,h);o.g.globalCompositeOperation='source-over';if(x+w<W)o.g.drawImage(pic,(n%4)*FW+FW-2,Math.floor(n/4)*FH,2,FH,x+w-1,(H-h)*.62,W-x-w+1,h);o.g.drawImage(o.label,0,0);o.art=o.g.getImageData(0,0,W,H).data}
  function draw(o){
    scene(o);
    var R=o.p*o.far,a=o.art,z=o.out.data,D=o.D,B=o.bg,n=D.length;
    for(var i=0,j=0;i<n;i++,j+=4){
      var e=R-D[i];
      if(e<-5||R<=0){z[j+3]=0;continue}
      if(e<0){z[j]=44;z[j+1]=56;z[j+2]=62;z[j+3]=(1+e/5)*120;continue}      /* damp edge creeping ahead */
      var m=step(0,26,e),wet=1-step(0,5,e),l=(a[j]*.3+a[j+1]*.59+a[j+2]*.11);  /* colour develops behind it */
      for(var q=0;q<3;q++){var v=l+(a[j+q]-l)*(.35+.65*m);v=v*(.55+.45*m)+B[q]*.12*(1-m);z[j+q]=v*(1-wet*.45)}
      z[j+3]=120+135*step(0,2.5,e);
    }
    o.g.putImageData(o.out,0,0);
  }

  function go(el,o){
    if(o.run)return;o.run=true;var last=performance.now();
    requestAnimationFrame(function f(now){
      var dt=Math.min(.05,Math.max(0,now-last)/1000);last=now;
      if(still.matches){o.p=o.to;o.f=o.to*(N-1)}
      else if(o.to)o.p=Math.min(1,o.p+dt*(.35+1.1*Math.sqrt(o.p)));   /* a drop, then it spreads */
      else o.p=Math.max(0,o.p-dt*(.5+1.5*o.p));
      if(o.to){if(o.p>.4)o.f=Math.min(N-1,o.f+dt*17)}else o.f=Math.max(0,o.f-dt*34);
      draw(o);
      if(o.p!==o.to||(o.to&&o.f<N-1))return requestAnimationFrame(f);
      o.run=false;if(!o.to){o.c.remove();live.delete(el)}
    });
  }
  function pour(el,x,y){
    if(!ready)return;var o=live.get(el);clearTimeout(o&&o.wait);
    if(!o||!o.c.isConnected){var r=el.getBoundingClientRect();try{o=build(el,x==null?r.width*.12:x-r.left,y==null?r.height/2:y-r.top)}catch(e){return}live.set(el,o)}
    o.to=1;go(el,o);
  }
  function dry(el,ms){var o=live.get(el);if(!o)return;clearTimeout(o.wait);o.wait=setTimeout(function(){o.to=0;go(el,o)},ms||0)}
  function btn(e){return e.target.closest&&e.target.closest(SEL)}
  function on(n,f){document.addEventListener(n,f,{passive:true})}
  on('pointerover',function(e){var b=btn(e);if(b&&e.pointerType!='touch'&&!b.contains(e.relatedTarget))pour(b,e.clientX,e.clientY)});
  on('pointerout',function(e){var b=btn(e);if(b&&e.pointerType!='touch'&&!b.contains(e.relatedTarget)&&!b.matches(':focus-visible'))dry(b)});
  on('pointerdown',function(e){var b=btn(e);if(b&&e.pointerType=='touch')pour(b,e.clientX,e.clientY)});
  on('pointerup',function(e){var b=btn(e);if(b&&e.pointerType=='touch')dry(b,1300)});
  on('pointercancel',function(e){var b=btn(e);if(b)dry(b,300)});
  on('focusin',function(e){var b=btn(e);if(b&&b.matches(':focus-visible'))pour(b)});
  on('focusout',function(e){var b=btn(e);if(b&&!b.matches(':hover'))dry(b)});
  addEventListener('resize',function(){document.querySelectorAll(SEL).forEach(function(b){var o=live.get(b);if(o){o.to=0;o.p=0;o.c.remove();live.delete(b)}})});
})();
