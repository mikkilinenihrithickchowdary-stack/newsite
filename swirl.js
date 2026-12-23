/* Personal Institution, fourth movement: the marbled sky swirls slowly; arches, table and people never move */
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var VS='#version 300 es\nin vec2 a;out vec2 q;void main(){q=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}',
  FS=`#version 300 es
precision highp float;uniform sampler2D T,S,M;uniform float t,E;in vec2 q;out vec4 c;const vec2 R=vec2(1488.,1536.);
/* a whirlpool: turns most at its centre, not at all at its rim; the angle breathes in and out on two slow, uneven beats */
vec2 pool(vec2 p,vec2 o,float r,float A,float w,float f,float e){vec2 d=p-o;float a=A*E*e*exp(-dot(d,d)/(r*r))*(.72*sin(t*w+f)-.72*sin(f)+.28*sin(t*w*1.73+f*2.)-.28*sin(f*2.)),s=sin(a),k=cos(a);return o+vec2(d.x*k-d.y*s,d.x*s+d.y*k);}
void main(){vec2 p=q*R;vec3 b=texture(T,q).rgb;vec2 m=texture(M,q).rg;
  if(m.r<.004){c=vec4(b,1.);return;}
  float e=.10+.90*smoothstep(0.,1.,m.g);vec2 g=p;
  g=pool(g,vec2(178.,880.),165.,1.05,.23,.2,e);g=pool(g,vec2(195.,470.),125.,.75,.19,1.1,e);g=pool(g,vec2(150.,690.),110.,-.60,.27,2.,e);
  g=pool(g,vec2(745.,925.),165.,1.10,.21,.6,e);g=pool(g,vec2(650.,700.),150.,-.62,.17,1.7,e);g=pool(g,vec2(790.,480.),190.,.60,.15,.3,e);g=pool(g,vec2(850.,1070.),110.,-.80,.24,2.4,e);
  g=pool(g,vec2(1240.,1010.),125.,1.05,.22,.9,e);g=pool(g,vec2(1350.,760.),170.,.62,.16,1.9,e);g=pool(g,vec2(1385.,1090.),105.,-.85,.25,.1,e);g=pool(g,vec2(1265.,520.),130.,-.62,.18,1.3,e);
  g+=e*E*vec2(9.*(sin(g.y*.0105+t*.37)-sin(g.y*.0105))+4.*(sin(g.y*.023-t*.51+g.x*.006)-sin(g.y*.023+g.x*.006)),8.*(sin(g.x*.0115-t*.33)-sin(g.x*.0115)));
  c=vec4(mix(b,texture(S,g/R).rgb,m.r),1.);}`;
  function load(u){return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i)};i.onerror=no;i.src=u})}
  var s=document.querySelector('.table');if(!s)return;
  function start(){Promise.all([load('/art/table.webp'),load('/art/table-sky.webp'),load('/art/table-map.webp')]).then(function(f){
    var c=document.createElement('canvas'),g=c.getContext('webgl2',{alpha:false,antialias:false}),img=s.querySelector('img');if(!g)return;c.width=1488;c.height=1536;c.setAttribute('aria-hidden','true');
    function sh(k,z){var x=g.createShader(k);g.shaderSource(x,z);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(x));return x}
    var P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,VS));g.attachShader(P,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))return;g.useProgram(P);
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);var a=g.getAttribLocation(P,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
    f.forEach(function(i,n){g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,i);
      [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]].forEach(function(k){g.texParameteri(g.TEXTURE_2D,k[0],k[1])})});
    var U=function(n){return g.getUniformLocation(P,n)},ut=U('t'),ue=U('E'),run=false,last=0,t=0;g.uniform1i(U('T'),0);g.uniform1i(U('S'),1);g.uniform1i(U('M'),2);
    function draw(){var e=Math.min(1,t/5);g.viewport(0,0,1488,1536);g.uniform1f(ut,t);g.uniform1f(ue,e*e*(3-2*e));g.drawArrays(g.TRIANGLE_STRIP,0,4);s.dataset.p=t.toFixed(2)}
    function frame(now){if(!run)return;t+=Math.min(.05,Math.max(0,now-last)/1000);last=now;draw();requestAnimationFrame(frame)}
    c.addEventListener('webglcontextlost',function(){run=false;img.style.visibility='';c.remove()});
    draw();s.appendChild(c);img.style.visibility='hidden';
    new IntersectionObserver(function(e){var v=e[e.length-1].isIntersecting&&c.isConnected;if(v&&!run){run=true;last=performance.now();requestAnimationFrame(frame)}else if(!v)run=false}).observe(s);
  }).catch(function(){})}
  /* the extra pictures load only when the drawing is getting close */
  var near=new IntersectionObserver(function(e){if(e[e.length-1].isIntersecting){near.disconnect();start()}},{rootMargin:'1200px'});near.observe(s);
})();
