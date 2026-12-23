/* Concept to Distribution, the last picture: scrolling swirls the marbled sky around three people who never move */
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var s=document.querySelector('.lounge');if(!s)return;
  var VS='#version 300 es\nin vec2 a;out vec2 q;void main(){q=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}',
  FS=`#version 300 es
precision highp float;uniform sampler2D T,S,M;uniform float p;in vec2 q;out vec4 c;
/* a whirlpool in the wet paint: turns most at its centre, not at all far away */
vec2 pool(vec2 g,vec2 o,float r,float A){vec2 d=g-o;float a=A*p*exp(-dot(d,d)/(r*r)),s=sin(a),k=cos(a);return o+vec2(d.x*k-d.y*s,d.x*s+d.y*k);}
void main(){vec3 b=texture(T,q).rgb;float m=texture(M,q).r;if(m<.004){c=vec4(b,1.);return;}
  vec2 g=q*951.;
  g=pool(g,vec2(150.,215.),150.,-3.0);g=pool(g,vec2(385.,300.),135.,2.7);g=pool(g,vec2(815.,120.),180.,3.2);g=pool(g,vec2(735.,400.),95.,-2.4);g=pool(g,vec2(300.,520.),95.,2.2);g=pool(g,vec2(420.,60.),130.,-2.2);
  g=pool(g,vec2(600.,310.),420.,2.5);                         /* and the whole sky turns around the man in the hat */
  vec3 w=texture(S,g/951.).rgb;c=vec4(mix(b,mix(b,w,smoothstep(0.,.03,p)),m),1.);}`;
  function load(u){return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i)};i.onerror=no;i.src=u})}
  function start(){Promise.all([load('/art/lounge.webp'),load('/art/lounge-sky.webp'),load('/art/lounge-map.webp')]).then(function(f){
    var N=innerWidth<=800?1268:1902,c=document.createElement('canvas'),g=c.getContext('webgl2',{alpha:false,antialias:false}),img=s.querySelector('img');if(!g)return;c.width=c.height=N;c.setAttribute('aria-hidden','true');
    function sh(k,z){var x=g.createShader(k);g.shaderSource(x,z);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(x));return x}
    var P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,VS));g.attachShader(P,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))return;g.useProgram(P);
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);var a=g.getAttribLocation(P,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
    f.forEach(function(i,n){g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,i);g.generateMipmap(g.TEXTURE_2D);
      [[g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.MIRRORED_REPEAT],[g.TEXTURE_WRAP_T,g.MIRRORED_REPEAT]].forEach(function(k){g.texParameteri(g.TEXTURE_2D,k[0],k[1])})});
    ['T','S','M'].forEach(function(n,i){g.uniform1i(g.getUniformLocation(P,n),i)});var up=g.getUniformLocation(P,'p'),x=0,v=0,run=false,seen=false,last=0;
    /* 0 as the picture enters at the bottom, 1 as it leaves at the top */
    function where(){var r=s.getBoundingClientRect();return Math.min(1,Math.max(0,(innerHeight-r.top)/(innerHeight+r.height)))}
    function draw(){g.viewport(0,0,N,N);g.uniform1f(up,x);g.drawArrays(g.TRIANGLE_STRIP,0,4);s.dataset.p=x.toFixed(3)}
    /* the paint has weight: it gathers speed, then glides on a little after the scroll stops */
    function frame(now){var dt=Math.min(.05,Math.max(0,now-last)/1000),to=where();last=now;v+=((to-x)*14-v*7.5)*dt;x+=v*dt;if(Math.abs(to-x)<.0004&&Math.abs(v)<.0004){x=to;v=0}draw();if(seen&&(x!==to||v))requestAnimationFrame(frame);else run=false}
    function wake(){if(!run&&seen&&c.isConnected){run=true;last=performance.now();requestAnimationFrame(frame)}}
    c.addEventListener('webglcontextlost',function(){seen=false;img.style.visibility='';c.remove()});
    x=where();draw();s.appendChild(c);img.style.visibility='hidden';addEventListener('scroll',wake,{passive:true});addEventListener('resize',wake);
    new IntersectionObserver(function(e){seen=e[e.length-1].isIntersecting;if(seen)wake()}).observe(s);
  }).catch(function(){})}
  var near=new IntersectionObserver(function(e){if(e[e.length-1].isIntersecting){near.disconnect();start()}},{rootMargin:'1200px'});near.observe(s);
})();
