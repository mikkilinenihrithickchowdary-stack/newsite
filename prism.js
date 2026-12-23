/* Personal Institution, third movement: the prism turns and gives off light; on scroll the field goes black,
   the shades and the hand burn red and the prism burns white */
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var VS='#version 300 es\nin vec2 a;out vec2 q;void main(){q=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}',
  FS=`#version 300 es
precision highp float;uniform sampler2D T,P,M;uniform float t,o,ang,asp;in vec2 q;out vec4 c;
const vec2 R=vec2(1510.,1041.),A=vec2(776.,579.),L0=vec2(629.,769.),N0=vec2(776.,729.),R0=vec2(926.,768.),Q=vec2(776.,705.);
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float lum(vec3 v){return dot(v,vec3(.3,.59,.11));}
float cr(vec2 a,vec2 b){return a.x*b.y-a.y*b.x;}
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
vec2 corner(float a){return vec2(776.+148.*sin(a),766.-37.*cos(a));}
/* how far inside a triangle, in pixels */
float tri(vec2 p,vec2 a,vec2 b,vec2 d){float s=sign(cr(b-a,d-a));return min(min(s*cr(b-a,p-a)/length(b-a),s*cr(d-b,p-b)/length(d-b)),s*cr(a-d,p-d)/length(a-d));}
vec3 face(vec3 w,vec2 b,vec2 d){w=mix(w,vec3(.3333),.03);return texture(T,(A*w.x+b*w.y+d*w.z)/R).rgb;}
void main(){
  /* frame: the figure is always whole; wider screens see more of the red field, which folds on from the painting's edge */
  float Vh=985.;vec2 p=vec2(745.+(q.x-.5)*Vh*asp,34.+q.y*Vh),s=p;float out_=max(46.-p.x,p.x-1464.);
  if(out_>0.){s.x=p.x<46.?92.-p.x:2928.-p.x;s.y=mix(p.y,p.y*.55,smoothstep(0.,110.,out_));}
  vec2 u=s/R;vec3 b=texture(P,u).rgb,m=out_>0.?vec3(1.,0.,0.):texture(M,u).rgb;
  float l=lum(b),d=length((p-Q)*vec2(1.,1.08)),disc=smoothstep(386.,380.,length(p-vec2(740.,404.))),pulse=1.+.07*sin(t*1.3);
  /* the field falls to black from the edges inwards */
  float far=clamp(length((p-vec2(745.,480.))/vec2(900.,700.)),0.,1.),k=smoothstep(0.,1.,clamp(o*1.5-.5*(1.-far),0.,1.));
  vec3 field=mix(b,b*(.012+.10*disc),k);
  float near=1./(1.+pow(d/235.,2.2));vec3 fig=mix(b,b*.20+l*near*1.35*vec3(1.,.96,.90),o);
  vec3 v=mix(fig,field,m.r);
  /* shades and brow */
  vec3 hot=(vec3(.30,.008,.004)+vec3(1.75,.15,.07)*smoothstep(.16,.62,l)*.62)*pulse+b*vec3(.35,.1,.1)*smoothstep(.6,.3,m.g);v=mix(v,mix(b,hot,o),min(1.,m.g*1.0));
  float sh=length(vec2(max(abs(p.x-760.)-112.,0.),(p.y-348.-(p.x-760.)*.135)*1.15));v+=vec3(.75,.045,.015)*exp(-max(sh-30.,0.)/62.)*o*(1.-m.g)*(.10+.9*l+.10*m.r*(1.-l))*pulse;
  /* hand */
  float top=smoothstep(1035.,800.,p.y);vec3 hh=b*vec3(1.55,1.1,1.)+vec3(.50,.022,.010)*(.22+.78*top)*(.75+.5*ns(p*.05));v=mix(v,mix(b,hh*pulse,o),m.b);
  v+=vec3(.55,.03,.01)*o*(1.-m.b)*(1.-m.r)*l*smoothstep(330.,60.,length((p-vec2(770.,930.))*vec2(.8,1.)));
  /* light leaving the prism: a halo and slow uneven rays */
  vec2 e=p-Q;float an=atan(e.y,e.x),ry=0.;vec2 dir=normalize(e+1e-4);
  ry=ns(dir*5.5+vec2(t*.13,-t*.09))*ns(dir*13.+vec2(-t*.17,t*.12)+7.);ry=pow(ry,1.5)*2.4;
  vec3 warm=mix(vec3(1.,.70,.36),vec3(1.,.97,.93),smoothstep(.15,.8,o));float hold=1.-.72*m.b;
  float halo=exp(-d*d/(150.*150.))*(.10+.34*o)+exp(-d/260.)*(.02+.15*o)+ry*exp(-d/(210.+170.*o))*(.10+.62*o);v+=warm*halo*hold*pulse*(1.-.85*m.g);
  /* the solid: corners turn on a flat ellipse seen from below, faces carry the painted hatching */
  vec3 white=mix(vec3(1.,.93,.76),vec3(1.),o);float line=1e3,lineIn=1e3;vec4 S=vec4(0.);
  if(abs(p.x-776.)<175.&&p.y>560.&&p.y<825.){vec2 C[4];for(int i=0;i<4;i++)C[i]=corner(ang+float(i)*1.5707963);
    vec2 bp=vec2((p.x-776.)/148.,(766.-p.y)/37.);float cs=cos(ang),sn=sin(ang);vec2 br=vec2(bp.x*cs-bp.y*sn,bp.x*sn+bp.y*cs);
    float ins=min(tri(p,C[0],C[1],C[2]),0.),q4=max(tri(p,C[0],C[1],C[2]),tri(p,C[0],C[2],C[3]));
    vec3 bt=texture(T,vec2(776.+br.x*146.,766.-br.y*35.)/R).rgb;S=vec4(bt,1.)*smoothstep(-.7,.7,q4+.5);
    for(int i=0;i<4;i++){vec2 x=C[i],y=C[(i+1)%4];float z=cr(x-A,y-A);line=min(line,seg(p,x,y));
      if(z<0.){vec3 w=vec3(cr(x-p,y-p),cr(y-p,A-p),cr(A-p,x-p))/z;float cx=(x.x+y.x)*.5-776.,wl=smoothstep(62.,-62.,cx);
        vec3 fc=mix(face(w,N0,R0),face(w,L0,N0),wl);float g=smoothstep(-.7,.7,tri(p,A,x,y));S=mix(S,vec4(fc,1.),g*smoothstep(0.,-1500.,z));
        line=min(line,min(seg(p,A,x),seg(p,A,y)));}}
    vec3 st=S.rgb/max(S.a,1e-3);st=mix(st*(1.+.12*sin(t*.9)),vec3(lum(st))*vec3(1.75,1.72,1.66)+.10,o*.85);v=mix(v,st,S.a);
    v=mix(v,white,smoothstep(2.9,1.1,line)*.96);v+=warm*exp(-line/9.)*(.16+.42*o);}
  c=vec4(v+(hash(p+fract(t))-.5)*.012,1.);}`;
  function load(u){return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i)};i.onerror=no;i.src=u})}
  var s=document.querySelector('.prism');if(!s)return;var wrap=s.parentNode;
  Promise.all([load('/art/prism.webp'),load('/art/prism-plate.webp'),load('/art/prism-mask.webp')]).then(function(f){
    var c=document.createElement('canvas'),g=c.getContext('webgl2',{alpha:false,antialias:false}),img=s.querySelector('img');if(!g)return;c.setAttribute('aria-hidden','true');
    function sh(k,z){var x=g.createShader(k);g.shaderSource(x,z);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(x));return x}
    var P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,VS));g.attachShader(P,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))return;g.useProgram(P);
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);var a=g.getAttribLocation(P,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
    f.forEach(function(i,n){g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,i);
      [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]].forEach(function(k){g.texParameteri(g.TEXTURE_2D,k[0],k[1])})});
    var U=function(n){return g.getUniformLocation(P,n)},ut=U('t'),uo=U('o'),ua=U('ang'),us=U('asp'),o=0,run=false,last=0,t=0,asp=1;g.uniform1i(U('T'),0);g.uniform1i(U('P'),1);g.uniform1i(U('M'),2);
    function size(){var r=s.getBoundingClientRect(),h=Math.round(Math.min(1080,Math.max(620,r.height*Math.min(devicePixelRatio||1,2))));asp=r.width/r.height;c.height=h;c.width=Math.round(h*asp)}
    /* wide screens hold the picture while the light changes; elsewhere it follows the picture up the screen */
    function where(){var span=wrap.offsetHeight-s.offsetHeight,r=s.getBoundingClientRect(),v=span>60?(48-wrap.getBoundingClientRect().top)/(span*.86):(innerHeight*.66-(r.top+r.height*.5))/(innerHeight*.30);v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)}
    function draw(){g.viewport(0,0,c.width,c.height);g.uniform1f(ut,t);g.uniform1f(uo,o);g.uniform1f(ua,t*.42);g.uniform1f(us,asp);g.drawArrays(g.TRIANGLE_STRIP,0,4);s.dataset.p=o.toFixed(3)}
    function frame(now){if(!run)return;var dt=Math.min(.05,Math.max(0,now-last)/1000);last=now;t+=dt;o+=(where()-o)*(1-Math.exp(-dt*2.4));draw();requestAnimationFrame(frame)}
    c.addEventListener('webglcontextlost',function(){run=false;img.style.visibility='';c.remove()});addEventListener('resize',function(){if(c.isConnected){size();draw()}});
    size();o=where();draw();s.appendChild(c);img.style.visibility='hidden';
    new IntersectionObserver(function(e){var v=e[e.length-1].isIntersecting&&c.isConnected;if(v&&!run){run=true;last=performance.now();requestAnimationFrame(frame)}else if(!v)run=false},{rootMargin:'60px'}).observe(s);
  }).catch(function(){});
})();
