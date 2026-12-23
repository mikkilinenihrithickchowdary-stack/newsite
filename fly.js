/* Fractional Partner: four men drift towards the blue sun in super slow motion, easing in and out; coats and limbs follow late.
   The visitor can turn them around the sun like a dial: drag, swipe sideways, the arrow keys,
   or, if they choose to, a hand in front of the camera (/hand/hand.js) */
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var VS='#version 300 es\nin vec2 a;out vec2 q;void main(){q=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}',
  /* all positions in the picture's own 1500 x 1034 space */
  FS=`#version 300 es
precision highp float;uniform sampler2D B,A;uniform vec4 V;uniform float t,Z,O,G;const vec2 SUN=vec2(786.,790.);const float sp[4]=float[4](-.62,-.22,.25,.62);   /* as they turn, the four spread into a full ring */
in vec2 q;out vec4 c;const vec2 R=vec2(1500.,1034.),K=vec2(1074.,883.);
const vec4 r[4]=vec4[4](vec4(318.667,694.000,272.667,302.000),vec4(398.000,467.333,330.000,238.667),vec4(711.333,424.000,358.000,231.333),vec4(958.667,613.333,302.667,286.667));const vec2 o[4]=vec2[4](vec2(0.0,0.0),vec2(537.0,0.0),vec2(0.0,453.0),vec2(537.0,453.0));
const vec2 go[4]=vec2[4](vec2(92.,30.),vec2(26.,46.),vec2(-2.,62.),vec2(-92.,44.));const float tw[4]=float[4](-.10,.13,-.13,.10),ph[4]=float[4](0.,1.7,3.1,4.6);
float ez(float x){x=clamp(x,0.,1.);return x*x*x*(x*(6.*x-15.)+10.);}
/* the orbit: round above the sun, flattened below it so nobody leaves the picture */
vec2 orb(float f){float b=smoothstep(-.35,.8,sin(f));return vec2(mix(335.,400.,b)*cos(f),mix(258.,92.,b)*sin(f));}
void main(){vec2 p=(V.xy+q*V.zw)*R;vec3 s=texture(B,p/R).rgb;
  for(int i=0;i<4;i++){float u=ez((t-1.-ph[i]*.7)/42.),soft=smoothstep(0.,8.,t);vec2 m=r[i].xy+r[i].zw*.5;
    float f0=atan((m.y-SUN.y)/258.,(m.x-SUN.x)/335.),open=sp[i]*smoothstep(0.,1.7,abs(O)),f=f0+O+open,co=cos(O+open),so=sin(O+open);vec2 g=go[i]*u,run=normalize(orb(f+.02)-orb(f-.02));
    vec2 at=m+orb(f)-orb(f0)+vec2(g.x*co-g.y*so,g.x*so+g.y*co)+soft*vec2(2.2*(sin(t*.31+ph[i])-sin(ph[i])),3.4*(sin(t*.24+ph[i]*2.)-sin(ph[i]*2.)));
    float an=O+open+tw[i]*u+soft*.012*(sin(t*.27+ph[i])-sin(ph[i])),k=(1.-.21*u)*(1.-.22*(smoothstep(-.35,.8,sin(f))-smoothstep(-.35,.8,sin(f0))));vec2 d=(p-at)/k;d+=run*G*smoothstep(20.,170.,length(d));float n=sin(an),e=cos(an);d=vec2(d.x*e+d.y*n,-d.x*n+d.y*e);
    float far=smoothstep(30.,170.,length(d));vec2 side=normalize(vec2(-d.y,d.x)+1e-4);d+=soft*far*side*3.6*(sin(t*.42-length(d)*.016+ph[i])-sin(-length(d)*.016+ph[i]));
    vec2 l=d+r[i].zw*.5;if(l.x<0.||l.y<0.||l.x>r[i].z||l.y>r[i].w)continue;vec4 w=textureLod(A,(o[i]+l*1.5)/K,Z);s=s*(1.-w.a)+w.rgb;}
  c=vec4(s,1.);}`;
  function load(u){return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i)};i.onerror=no;i.src=u})}
  var box=null;
  function init(){
    var s=document.querySelector('.flyers');if(!s||s.closest('x-dc'))return setTimeout(init,80);if(s===box)return;box=s;
    function start(){Promise.all([load('/art/flyers-sky.webp'),load('/art/flyers-men.webp')]).then(function(f){
      var c=document.createElement('canvas'),g=c.getContext('webgl2',{alpha:false,antialias:false}),img=s.querySelector('img');if(!g)return;c.setAttribute('aria-hidden','true');
      function sh(k,z){var x=g.createShader(k);g.shaderSource(x,z);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(x));return x}
      var P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,VS));g.attachShader(P,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))return;g.useProgram(P);
      g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);var a=g.getAttribLocation(P,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
      f.forEach(function(i,n){g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,n==1);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,i);g.generateMipmap(g.TEXTURE_2D);
        [[g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]].forEach(function(k){g.texParameteri(g.TEXTURE_2D,k[0],k[1])})});
      var U=function(n){return g.getUniformLocation(P,n)},ut=U('t'),uO=U('O'),uG=U('G'),O=0,W=0,G=0,held=null,aim=null,palm=false,A=0,t=0,run=false,last=0;g.uniform1i(U('B'),0);g.uniform1i(U('A'),1);
      function fit(){var b=s.getBoundingClientRect();if(!b.width)return;var d=Math.min(2,devicePixelRatio||1,2250/b.width),z=Math.max(b.width/1500,b.height/1034),w=b.width/(1500*z),h=b.height/(1034*z),o=getComputedStyle(img).objectPosition.split(' ');
        g.uniform1f(U('Z'),Math.max(0,Math.log2(2250/(1500*z*d))));c.width=Math.round(b.width*d);c.height=Math.round(b.height*d);g.viewport(0,0,c.width,c.height);g.uniform4f(U('V'),(1-w)*parseFloat(o[0])/100,(1-h)*parseFloat(o[1])/100,w,h);draw()}
      function draw(){g.uniform1f(ut,t);g.uniform1f(uO,O);g.uniform1f(uG,G);s.dataset.turn=(O*57.2958).toFixed(1);g.drawArrays(g.TRIANGLE_STRIP,0,4);s.dataset.p=t.toFixed(1)}
      function frame(now){if(!run)return;var dt=Math.min(.05,Math.max(0,now-last)/1000);t+=dt;last=now;
        if(aim!==null){/* the hand: slow motion. The speed itself eases, in and out, like something heavy in water */
          for(var h=dt/4,i=0;i<4;i++){A+=((aim*.95-W)*5.3-A*4.6)*h;W+=A*h;O+=W*h}if(!aim&&!palm&&Math.abs(W)<.003&&Math.abs(A)<.003){aim=null;W=A=0}}
        else if(held){W+=((held.sum/Math.max(dt,.004))-W)*(1-Math.exp(-dt*14));O+=held.sum;held.sum=0}else{O+=W*dt;W*=Math.exp(-dt*1.15);if(Math.abs(W)<.002)W=0}
        W=Math.max(-7,Math.min(7,W));G+=(Math.max(-1,Math.min(1,W/3.2))*46-G)*(1-Math.exp(-dt*5));draw();requestAnimationFrame(frame)}
      c.addEventListener('webglcontextlost',function(){run=false;img.style.visibility='';c.remove()});
      s.appendChild(c);img.style.visibility='hidden';fit();new ResizeObserver(fit).observe(s);
      /* turning them: the angle the pointer sweeps around the sun; close to the sun it counts for less, so nothing jumps */
      function ang(e){var b=s.getBoundingClientRect(),z=Math.max(b.width/1500,b.height/1034),o=getComputedStyle(img).objectPosition.split(' '),x=e.clientX-b.left-(b.width-1500*z)*parseFloat(o[0])/100-786*z,y=e.clientY-b.top-(b.height-1034*z)*parseFloat(o[1])/100-790*z,r=Math.hypot(x,y);return {a:Math.atan2(y,x),k:r/(r+70*z)}}
      s.style.pointerEvents=c.style.pointerEvents='auto';c.style.cursor='grab';c.style.touchAction='pan-y';c.style.userSelect=c.style.webkitUserSelect='none';
      c.addEventListener('pointerdown',function(e){if(e.button)return;var q=ang(e);held={id:e.pointerId,a:q.a,sum:0};W=A=0;aim=null;c.setPointerCapture(e.pointerId);c.style.cursor='grabbing'});
      c.addEventListener('pointermove',function(e){if(!held||e.pointerId!==held.id)return;var q=ang(e),d=q.a-held.a;d-=6.28319*Math.round(d/6.28319);held.a=q.a;held.sum+=d*q.k});
      function drop(e){if(held&&e.pointerId===held.id){held=null;c.style.cursor='grab'}}
      ['pointerup','pointercancel','lostpointercapture'].forEach(function(n){c.addEventListener(n,drop)});
      c.removeAttribute('aria-hidden');c.tabIndex=0;c.setAttribute('role','slider');c.setAttribute('aria-label','Four men flying around a blue sun. Turn them with the left and right arrow keys');c.setAttribute('aria-valuemin',-180);c.setAttribute('aria-valuemax',180);c.setAttribute('aria-valuenow',0);
      c.addEventListener('keydown',function(e){var k={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(!k)return;e.preventDefault();aim=null;A=0;W=k*Math.min(3,Math.abs(W)+.6);var v=(O+W/1.15)*57.2958;c.setAttribute('aria-valuenow',Math.round(v-360*Math.round(v/360)))});
      /* the line under the picture. Laptops and tablets can use a hand; phones swipe */
      var phone=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<700,cam=!phone&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.WebAssembly;
      var line=document.createElement('p'),say=document.createElement('span'),btn=document.createElement('button'),stop=null,turn=0;line.className='turn note';say.setAttribute('role','status');btn.type='button';line.appendChild(say);
      function tell(m,b){say.textContent=m;btn.textContent=b||''}
      function letgo(){palm=false;if(aim!==null)aim=0}
      function idle(m,b){tell(m||'drag to turn them, or',b||'use your hand')}
      function end(m,b){turn++;if(stop){stop();stop=null}letgo();s.dataset.hand='off';idle(m,b)}
      if(cam){line.appendChild(document.createTextNode(' '));line.appendChild(btn);idle()}else tell(phone?'swipe to turn them. use your hand on a laptop or iPad':'drag to turn them around the sun');
      s.appendChild(line);
      btn.addEventListener('click',function(){
        if(s.dataset.hand==='on')return end();
        var me=++turn;s.dataset.hand='on';tell('allow the camera. the picture never leaves your device','stop');
        var eye=navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:640},height:{ideal:480},frameRate:{ideal:30}}});
        var v=document.createElement('video');v.muted=v.autoplay=v.playsInline=true;['muted','autoplay','playsinline'].forEach(function(n){v.setAttribute(n,'')});v.setAttribute('aria-hidden','true');v.tabIndex=-1;
        v.style.cssText='position:absolute;right:0;bottom:0;left:auto;top:auto;z-index:2;width:clamp(112px,15%,200px);height:auto;aspect-ratio:4/3;object-fit:cover;transform:scaleX(-1);background:#12100E;pointer-events:none';s.appendChild(v);v.play().catch(function(){});
        import('/hand/hand.js').then(function(h){return h.follow(eye,v,{
          gone:function(){return me!==turn},fail:function(e){if(me===turn)sorry(e)},cost:function(ms){s.dataset.ms=ms.toFixed(1)},
          tilt:function(v){if(me!==turn||held)return;palm=true;aim=v},drop:letgo,
          say:function(k,n){if(me===turn)tell(k=='hold'?'tilt your palm left or right':k=='look'?'hold up an open hand':'getting ready'+(n?' '+n+'%':''),'stop')}})})
        .then(function(f){if(me!==turn)f();else stop=f},function(e){v.remove();eye.then(function(q){q.getTracks().forEach(function(t){t.stop()})},function(){});if(me===turn)sorry(e)})});
      /* say plainly what went wrong, with the browser's own word for it */
      function sorry(e){var n=e&&e.name||'',w=(n&&n!='Error'?n:String(e&&e.message||e)).slice(0,40);s.dataset.why=n+' '+(e&&e.message||e);
        end(n=='NotAllowedError'?'the camera is blocked. allow it in the browser settings, then':n=='NotFoundError'?'no camera found. you can still drag, or':n=='NotReadableError'?'another app is using the camera. close it, then':'the hand control did not start ('+w+'). you can still drag, or','try again')}
      /* the camera goes off by itself when the picture or the page is out of sight */
      function away(){if(s.dataset.hand==='on')end()}
      document.addEventListener('visibilitychange',function(){if(document.hidden)away()});addEventListener('pagehide',away);
      /* leaving the picture lets them start again from where they were drawn */
      new IntersectionObserver(function(e){var v=e[e.length-1].isIntersecting&&c.isConnected;if(v&&!run){run=true;if(t>44){t=0;O=W=G=A=0;aim=null}last=performance.now();requestAnimationFrame(frame)}else if(!v){run=false;away()}}).observe(s);
    }).catch(function(){})}
    var near=new IntersectionObserver(function(e){if(e[e.length-1].isIntersecting){near.disconnect();start()}},{rootMargin:'1200px'});near.observe(s);
  }
  init();
})();
