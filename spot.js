/* The ending: the ember in the painting is the only lamp. As the visitor scrolls the room goes dark and its beam finds the eye */
(function(){
  var still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var VS='#version 300 es\nin vec2 a;out vec2 q;void main(){q=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}',
  FS=`#version 300 es
precision highp float;uniform sampler2D T,X;uniform vec2 S,E,G;uniform vec4 P,V;uniform float D,U;in vec2 q;out vec4 c;
float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}
void main(){vec2 p=q*S,d=p-E,ax=normalize(G-E),n=vec2(-ax.y,ax.x);float L=length(G-E),t=dot(d,ax),s=dot(d,n),r=length(d);
  float w=U*.02+max(t,0.)*min(.36,.28*U/L),cone=exp(-pow(abs(s)/w,2.6))*smoothstep(0.,U*.06,t)*(1.-smoothstep(L*1.0,L*1.75,t));
  float pool=exp(-dot(p-G,p-G)/(U*U*.10)),near=exp(-r*r/(U*U*.055));
  vec2 z=(p-P.xy)/P.zw;vec3 o;
  if(z.y>=0.){float u=V.x+z.x*V.z,v=V.y+z.y*V.w;        /* v counts painting heights: 1 is its lower edge, beyond it the sky goes on */
    vec3 k=mix(texture(T,vec2(u,min(v,.999))).rgb,texture(X,vec2(u,(v*1668.-1200.)/2900.)).rgb,smoothstep(.725,.765,v));
    float hz=1.-(S.y-p.y)/P.w*V.w;k=mix(k,texture(T,vec2(u,clamp(hz,0.,.999))).rgb,smoothstep(.862,.905,hz+.012*sin(u*23.)));   /* its red horizon closes the scene */
    k*=1.-.38*smoothstep(.9,1.35,v);float l=.05+.98*near*smoothstep(U*.005,U*.05,r)+.16*near+.55*cone+.50*pool;o=k*mix(1.,l,D);}
  else{o=mix(vec3(.745,.184,.141),vec3(.042,.020,.016),D);}
  o+=vec3(1.,.66,.30)*D*(.17*cone*(1.-.55*smoothstep(0.,L*1.4,t))+.34*exp(-r*r/(U*U*.0011))+.12*exp(-r*r/(U*U*.010)));
  o+=(h(p)-.5)*.012;c=vec4(o,1.);}`;
  var box=null;
  function init(){
    var s=document.querySelector('.cast');if(!s||s.closest('x-dc'))return setTimeout(init,80);if(s===box)return;box=s;
    var sec=s.closest('.enq'),sky=sec.querySelector('.sky'),eye=sec.querySelector('.eye'),box2=sec.querySelector('.formbox'),line=sec.querySelector('.hd'),i=new Image(),e=new Image();
    var left=2;i.onload=e.onload=function(){if(--left)return;
      var c=document.createElement('canvas'),g=c.getContext('webgl2',{alpha:false,antialias:false});if(!g)return;c.setAttribute('aria-hidden','true');
      function sh(k,z){var x=g.createShader(k);g.shaderSource(x,z);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(x));return x}
      var Q=g.createProgram();g.attachShader(Q,sh(g.VERTEX_SHADER,VS));g.attachShader(Q,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(Q);if(!g.getProgramParameter(Q,g.LINK_STATUS))return;g.useProgram(Q);
      g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);var a=g.getAttribLocation(Q,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
      [i,e].forEach(function(z,n){g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,z);g.generateMipmap(g.TEXTURE_2D);[[g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,n?g.MIRRORED_REPEAT:g.CLAMP_TO_EDGE]].forEach(function(k){g.texParameteri(g.TEXTURE_2D,k[0],k[1])})});
      var u=function(n){return g.getUniformLocation(Q,n)},uD=u('D'),x=0,z=0,run=false,last=0,from=0,to=1,ef=0,et=1;
      g.uniform1i(u('T'),0);g.uniform1i(u('X'),1);
      function fit(){var b=s.getBoundingClientRect(),k=sky.getBoundingClientRect(),m=eye.getBoundingClientRect();if(!b.width||!k.width)return;
        var d=Math.min(1.5,devicePixelRatio||1,Math.sqrt(5e6/(b.width*b.height)));c.width=Math.round(b.width*d);c.height=Math.round(b.height*d);g.viewport(0,0,c.width,c.height);
        var f=Math.max(k.width/i.width,k.height/i.height),vw=k.width/(i.width*f),vh=k.height/(i.height*f),ox=parseFloat(getComputedStyle(sky).objectPosition)/100,vx=(1-vw)*ox,vy=(1-vh)*.5,px=k.left-b.left,py=k.top-b.top;
        g.uniform2f(u('S'),b.width,b.height);g.uniform4f(u('P'),px,py,k.width,k.height);g.uniform4f(u('V'),vx,vy,vw,vh);
        g.uniform2f(u('E'),px+(.498-vx)/vw*k.width,py+(.612-vy)/vh*k.height);g.uniform2f(u('G'),m.left-b.left+m.width*.5,m.top-b.top+m.height*.60);g.uniform1f(u('U'),Math.max(k.width*.62,Math.min(m.width,640)));
        var y=scrollY,end=document.documentElement.scrollHeight-innerHeight;from=k.top+y+k.height*.45-innerHeight*.5;to=Math.min(box2.getBoundingClientRect().top+y-innerHeight*.62,end-4);from=Math.min(from,to-200);et=Math.min(line.getBoundingClientRect().bottom+y-innerHeight*.94,end-4);ef=Math.min(m.top+y-innerHeight,et-200);   /* dark before the words arrive; the eye opens after them */draw()}
      function at(a,b){return Math.min(1,Math.max(0,(scrollY-a)/(b-a)))}
      function where(){return still?1:at(from,to)}
      function lid(){return still?1:at(ef,et)}
      function draw(){var D=x*x*x*(x*(6*x-15)+10);g.uniform1f(uD,D);g.drawArrays(g.TRIANGLE_STRIP,0,4);sec.dataset.p=D.toFixed(2);eye.at=z;if(eye.look)eye.look(z)}
      function frame(now){var dt=Math.min(.05,Math.max(0,now-last)/1000),w=where(),v=lid(),k=1-Math.exp(-dt*3.5);last=now;x+=(w-x)*k;z+=(v-z)*k;if(Math.abs(w-x)<.0006)x=w;if(Math.abs(v-z)<.0006)z=v;draw();if((x!==w||z!==v)&&s.isConnected)requestAnimationFrame(frame);else run=false}
      function go(){if(!s.isConnected){removeEventListener('scroll',go);box=null;return init()}if(run||where()===x&&lid()===z)return;run=true;last=performance.now();requestAnimationFrame(frame)}
      c.addEventListener('webglcontextlost',function(){sky.style.visibility='';c.remove()});
      s.appendChild(c);sky.style.visibility='hidden';fit();x=where();z=lid();draw();new ResizeObserver(function(){fit();go()}).observe(sec);addEventListener('scroll',go,{passive:true});addEventListener('resize',function(){fit();go()});addEventListener('load',function(){fit();go()});
    };
    var near=new IntersectionObserver(function(v){if(v[v.length-1].isIntersecting){near.disconnect();i.src=sky.getAttribute('src');e.src='/art/ember-sky.webp'}},{rootMargin:'1500px'});near.observe(sec);
  }
  init();
})();
