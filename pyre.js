/* Personal Institution opening: the fire burns and grows, the man floats away as the visitor scrolls */
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var VS='#version 300 es\nin vec2 a;out vec2 q;void main(){q=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}',
  FS=`#version 300 es
precision highp float;uniform sampler2D S,F,N;uniform float t,o;in vec2 q;out vec4 c;const vec2 R=vec2(1510.,1041.),B=vec2(585.,942.);
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
vec4 flame(vec2 g){vec2 u=(g-vec2(400.,240.))/vec2(400.,720.);if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec4(0.);return texture(F,u);}
/* the painted flame climbs through itself: two copies half a beat apart, each fading out as the other fades in */
vec4 burn(vec2 p){vec2 g=B+(p-B)/vec2(1.+.12*o,1.+.25*o);float h=clamp((B.y-g.y)/680.,0.,1.),a=smoothstep(0.,.16,h);
  vec2 k=vec2(ns(vec2(g.x*.011,g.y*.010+t*.95)),ns(vec2(g.x*.013+9.,g.y*.012+t*1.15)))-.5,k2=vec2(ns(vec2(g.x*.032,g.y*.026+t*1.9))-.5,0.);
  g+=(k*vec2(46.,34.)*(.35+.9*h)+k2*13.)*a;g.x+=a*h*16.*sin(t*.9-h*5.);vec4 s=vec4(0.);
  for(int i=0;i<2;i++){float ph=fract(t*.42+float(i)*.5+ns(g*.007)*.35),w=1.-abs(2.*ph-1.);s+=w*flame(g+vec2(0.,(ph-.5)*64.*a));}
  float f=1.+.10*(ns(vec2(t*2.2,3.))-.4)+.12*o;s.rgb*=f;return s;}
vec4 man(vec2 p){vec2 at=vec2(980.,515.)+o*vec2(262.,-255.)+vec2(5.*sin(t*.43),7.*sin(t*.61));at.y-=34.*sin(o*3.14159)*.6;float z=1.-.40*o,r=-.02*sin(t*.5)+.20*o,cs=cos(r),sn=sin(r);
  vec2 v=p-at;v=vec2(v.x*cs+v.y*sn,-v.x*sn+v.y*cs)/z;vec2 g=v+vec2(980.,515.);
  float hair=smoothstep(1088.,1040.,g.x)*smoothstep(450.,430.,g.y)*step(360.,g.y);g.y+=hair*3.2*sin(t*1.7+g.x*.09);
  vec2 u=(g-vec2(745.,355.))/vec2(470.,320.);if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec4(0.);return texture(N,u);}
void main(){vec2 p=q*R;vec4 s=texture(S,q);
  /* firelight on the clouds and the stone */
  vec2 d=(p-vec2(590.,760.-90.*o))/vec2(330.,400.);float L=exp(-dot(d,d))*(.16+.34*o)*(.85+.4*ns(vec2(t*1.8,7.)));s.rgb+=s.rgb*L*vec3(2.4,.9,.35)+L*vec3(.055,.014,.002);
  vec4 f=burn(p);s.rgb=f.rgb+s.rgb*(1.-f.a);
  for(int i=0;i<16;i++){float n=float(i),l=fract(t*(.07+.05*hash(vec2(n,1.)))+hash(vec2(n,2.)));vec2 e=vec2(590.+(hash(vec2(n,3.))-.5)*150.+60.*sin(l*7.+n)*l+l*70.,900.-l*(620.+260.*o));vec2 v=p-e;v=vec2(v.x+v.y*.4*sin(n+t),v.y*.55);
    float r=(1.4+2.2*hash(vec2(n,4.)))*(1.-l*.6),k=smoothstep(r+1.,r-.6,length(v))*smoothstep(0.,.12,l)*smoothstep(1.,.6,l)*(.35+.65*o);s.rgb=mix(s.rgb,mix(vec3(1.,.62,.25),vec3(.80,.16,.07),l),k);}
  vec4 m=man(p);s.rgb=m.rgb*(1.+vec3(.10,.03,0.)*o)+s.rgb*(1.-m.a);c=vec4(s.rgb,1.);}`;
  function load(u){return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i)};i.onerror=no;i.src=u})}
  var s=document.querySelector('.pyre');if(!s)return;var stage=s.closest('.stage'),wrap=stage.parentNode;
  Promise.all([load('/art/pyre-sky.webp'),load('/art/pyre-flame.webp'),load('/art/pyre-man.webp')]).then(function(f){
    var c=document.createElement('canvas'),g=c.getContext('webgl2',{alpha:false,antialias:false}),img=s.querySelector('img');if(!g)return;c.width=1888;c.height=1302;c.setAttribute('aria-hidden','true');
    function sh(k,z){var x=g.createShader(k);g.shaderSource(x,z);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(x));return x}
    var P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,VS));g.attachShader(P,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))return;g.useProgram(P);
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);var a=g.getAttribLocation(P,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
    f.forEach(function(i,n){g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,i);if(n==2)g.generateMipmap(g.TEXTURE_2D);
      [[g.TEXTURE_MIN_FILTER,n==2?g.LINEAR_MIPMAP_LINEAR:g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]].forEach(function(k){g.texParameteri(g.TEXTURE_2D,k[0],k[1])})});
    var U=function(n){return g.getUniformLocation(P,n)},ut=U('t'),uo=U('o'),o=0,run=false,last=0,t=0;g.uniform1i(U('S'),0);g.uniform1i(U('F'),1);g.uniform1i(U('N'),2);
    function where(){var span=wrap.offsetHeight-stage.offsetHeight,v=span>60?(stage.offsetTop-wrap.offsetTop)/(span*.92):scrollY/Math.max(200,s.offsetHeight*.75);v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)}
    function draw(){g.viewport(0,0,c.width,c.height);g.uniform1f(ut,t);g.uniform1f(uo,o);g.drawArrays(g.TRIANGLE_STRIP,0,4);s.dataset.p=o.toFixed(3)}
    function frame(now){if(!run)return;var dt=Math.min(.05,Math.max(0,now-last)/1000);last=now;t+=dt;o+=(where()-o)*(1-Math.exp(-dt*2.4));draw();requestAnimationFrame(frame)}
    c.addEventListener('webglcontextlost',function(){run=false;img.style.visibility='';c.remove()});
    o=where();draw();s.appendChild(c);img.style.visibility='hidden';
    new IntersectionObserver(function(e){var v=e[e.length-1].isIntersecting&&c.isConnected;if(v&&!run){run=true;last=performance.now();requestAnimationFrame(frame)}else if(!v)run=false},{rootMargin:'60px'}).observe(s);
  }).catch(function(){});
})();
