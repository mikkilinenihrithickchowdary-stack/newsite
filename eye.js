/* The ending's eye: the ember's light finds it closed in the dark; it cracks, then slowly opens as the visitor scrolls.
   Only the upper lid moves: its line, lashes and folds ride down onto the lower lid; the drawing itself is untouched */
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  /* every 50 px from x=100: top of the lash band, its lower edge, where it rests when shut */
  var T=[974,932,893,862,821,787,775,763,747,741,725,722,715,704,702,697,696,693,695,708,713,716,730,737,750,766,782,800,824,876,896,908,923,940,955],
      U=[974,972,970,952,922,893,858,837,822,810,806,801,797,794,791,790,789,789,790,792,795,799,805,819,831,850,862,890,957,957,962,966,966,966,968],
      L=[974,990,1020,1038,1046,1018,998,984,973,962,956,951,947,945,947,952,960,968,977,987,998,997,997,998,997,1001,997,998,998,1005,1012,1012,990,974,968];
  var VS='#version 300 es\nin vec2 a;out vec2 q;void main(){q=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}',
  FS=`#version 300 es
precision highp float;uniform sampler2D I,C;uniform float O,V;in vec2 q;out vec4 c;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 lid(float x){float t=clamp((x-100.)/1700.,0.,1.)*255.;int i=int(min(t,254.));return mix(texelFetch(C,ivec2(i,0),0).rgb,texelFetch(C,ivec2(i+1,0),0).rgb,t-float(i));}
float s(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
vec3 at(float x,float y,vec2 gx,vec2 gy){return textureGrad(I,vec2(x/2000.,(clamp(y,130.,1248.)-128.)/1122.),gx,gy).rgb;}
void main(){vec2 p=vec2(q.x*2000.,128.+q.y*1122.);vec3 k=lid(p.x);k.y-=5.*s(150.,320.,p.x)*(1.-s(1480.,1560.,p.x));float d=max(0.,k.z+9.*s(0.,30.,k.z-k.y)-k.y)*(1.-O),B=k.y-k.x,y=p.y,E=k.y+d,px=fwidth(p.y);
  if(y<=E+px&&(d>.5||y<k.x)){y=min(y,E);float lo=60.,hi=k.y,g;     /* which line of the drawing has slid down to here */
    for(int j=0;j<13;j++){g=(lo+hi)*.5;float w=s(k.x-330.,k.x-80.,g),m=g+d*w+(1.-O)*(16.*(1.-s(k.x-330.,k.x-90.,g))+.34*B*s(k.x-110.,k.x,g)*(1.-s(k.x,k.y,g)));if(m<y)lo=g;else hi=g;}y=(lo+hi)*.5;}
  vec2 gx=vec2(dFdx(p.x)/2000.,0.),gy=vec2(0.,dFdy(p.y)/1122.);     /* steady sampling, so the lid's edge shows no seam */
  vec3 o=mix(at(p.x,y,gx,gy),at(p.x,p.y,gx,gy),d>.5?smoothstep(-px,px,p.y-E):0.);
  /* the light starts at the lid and spreads until it fills the whole picture, edge to edge */
  float r=length((p-vec2(1000.,850.))/vec2(1290.,820.))+.05*(n(p/170.)-.5),m=(1.-s(.30,1.,r/mix(.35,3.4,V)))*s(0.,.55,V);
  o*=mix(vec3(.050,.026,.022),vec3(1.03,1.,.97),pow(m,.75));c=vec4(o,1.);}`;
  var box=null;
  function ez(t){t=t<0?0:t>1?1:t;return t*t*t*(t*(6*t-15)+10)}
  function init(){
    var s=document.querySelector('.eye');if(!s||s.closest('x-dc'))return setTimeout(init,80);if(s===box)return;box=s;
    var line=s.parentNode.querySelector('.hd>span[aria-hidden]'),img=s.querySelector('img'),i=new Image();i.onload=function(){
      var c=document.createElement('canvas'),g=c.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});if(!g)return;c.setAttribute('aria-hidden','true');
      function sh(k,z){var x=g.createShader(k);g.shaderSource(x,z);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(x));return x}
      var P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,VS));g.attachShader(P,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))return;g.useProgram(P);
      g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);var a=g.getAttribLocation(P,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
      function par(z){[[g.TEXTURE_MIN_FILTER,z[0]],[g.TEXTURE_MAG_FILTER,z[1]],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]].forEach(function(k){g.texParameteri(g.TEXTURE_2D,k[0],k[1])})}
      g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,i);g.generateMipmap(g.TEXTURE_2D);par([g.LINEAR_MIPMAP_LINEAR,g.LINEAR]);
      function curve(A,t){var j=Math.min(33,t|0),f=t-j,p0=A[Math.max(0,j-1)],p1=A[j],p2=A[j+1],p3=A[Math.min(34,j+2)];return .5*(2*p1+(p2-p0)*f+(2*p0-5*p1+4*p2-p3)*f*f+(3*p1-p0-3*p2+p3)*f*f*f)}
      for(var D=new Float32Array(1024),j=0;j<256;j++)[T,U,L].forEach(function(A,z){D[j*4+z]=curve(A,j/255*34)});
      g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA32F,256,1,0,g.RGBA,g.FLOAT,D);par([g.NEAREST,g.NEAREST]);
      var u=function(n){return g.getUniformLocation(P,n)},O=u('O'),V=u('V'),x=0;g.uniform1i(u('I'),0);g.uniform1i(u('C'),1);
      function fit(){var b=s.getBoundingClientRect();if(!b.width)return;var d=Math.min(2,devicePixelRatio||1,2400/b.width);c.width=Math.round(b.width*d);c.height=Math.round(b.height*d);g.viewport(0,0,c.width,c.height);draw()}
      function draw(){var o=.16*ez((x-.40)/.24)+.84*ez((x-.56)/.44);g.uniform1f(O,o);g.uniform1f(V,ez((x-.08)/.52));g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.drawArrays(g.TRIANGLE_STRIP,0,4);s.dataset.open=o.toFixed(2);if(line)line.style.opacity=ez((o-.12)/.88).toFixed(3)}   /* the last line arrives with the opening eye */
      var to=0,run=false,last=0;function step(now){var dt=Math.min(.05,Math.max(0,now-last)/1000),m=(to-x)*(1-Math.exp(-dt*3.2)),k=.20*dt;last=now;x+=Math.max(-k*2,Math.min(k,m));if(Math.abs(to-x)<.001)x=to;draw();if(x!==to&&s.isConnected)requestAnimationFrame(step);else run=false}
      s.look=function(v){to=v;if(!run&&to!==x){run=true;last=performance.now();requestAnimationFrame(step)}};x=to=s.at||0;c.addEventListener('webglcontextlost',function(){img.style.visibility='';c.remove();s.look=null});
      s.appendChild(c);img.style.visibility='hidden';fit();new ResizeObserver(fit).observe(s);
    };
    var near=new IntersectionObserver(function(v){if(v[v.length-1].isIntersecting){near.disconnect();i.src='/art/eye.webp'}},{rootMargin:'2000px'});near.observe(s);
  }
  init();
})();
