/* House of Svolta board: four pictures wake as the visitor scrolls. Nothing moves unless they do. */
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var FS=`#version 300 es
precision highp float;
uniform sampler2D O,B,M;uniform float p,t;in vec2 v;out vec4 c;
const float N=1254.,C=418.;
float ss(float a,float b,float x){return smoothstep(a,b,x);}
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec2 org;
vec2 uv(vec2 q){return (org+clamp(q,vec2(1.5),vec2(C-1.5)))/N;}
vec3 O3(vec2 q){return texture(O,uv(q)).rgb;} vec3 B3(vec2 q){return texture(B,uv(q)).rgb;} float M1(vec2 q){return texture(M,uv(q)).r;}
/* one leaf: swings about its stem, fading out around it */
vec2 leaf(vec2 q,vec2 stem,vec2 mid,float r,float a){float w=exp(-dot(q-mid,q-mid)/(r*r));vec2 d=q-stem;return w*a*vec2(-d.y,d.x);}
void main(){
  vec2 P=v*N,g=min(floor(P/C),vec2(2.));org=g*C;vec2 q=P-org;vec3 col=O3(q);
  float wake=ss(.05,.3,p);
  if(g.x<.5&&g.y<.5){                                   /* the hand comes down and stops short of the fruit */
    float k=1.-ss(.20,.56,p),r=-k*.09;vec2 pv=vec2(340.,-60.),s=q+vec2(-k*16.,k*46.);
    s=pv+mat2(cos(r),-sin(r),sin(r),cos(r))*(s-pv);
    float sh=M1(s-vec2(-6.,16.))*.35*(1.-k*.7);
    col=mix(mix(O3(q),B3(q)*(1.-sh*.6*ss(0.,.1,k)),ss(0.,.10,k)),O3(s),M1(s));
  }else if(g.x>1.5&&g.y<.5){                            /* olive leaves */
    float e=ss(0.,34.,q.x)*ss(0.,34.,C-q.x)*ss(0.,60.,q.y)*ss(0.,26.,C-q.y);
    float s0=sin(t*.9),s1=sin(t*1.25+1.),s2=sin(t*1.05+2.3),s3=sin(t*1.45+.6),s4=sin(t*1.2+3.6);
    vec2 d=leaf(q,vec2(165.,20.),vec2(230.,230.),210.,s0*.035);
    d+=leaf(q,vec2(150.,70.),vec2(85.,215.),78.,s1*.085);
    d+=leaf(q,vec2(278.,205.),vec2(205.,290.),66.,s2*.13);
    d+=leaf(q,vec2(300.,240.),vec2(250.,360.),52.,s3*.12);
    d+=leaf(q,vec2(312.,250.),vec2(345.,325.),50.,s4*.11);
    d+=leaf(q,vec2(275.,190.),vec2(355.,165.),56.,s1*-.09);
    col=O3(q-d*wake*e);
  }else if(g.x<.5&&g.y>1.5){                            /* ivy over the arch, quieter */
    float w=(1.-ss(110.,190.,q.x+q.y*.12)+(1.-ss(120.,175.,q.y))*(1.-ss(300.,340.,q.x)))*ss(0.,30.,q.x)*ss(0.,30.,q.y)*ss(0.,30.,C-q.y);
    w=min(w,1.)*wake;
    vec2 d=vec2(sin(t*1.1+n(q*.018)*7.),cos(t*.9+n(q*.02+9.)*7.)*.7)*w*3.4;col=O3(q-d);
  }else if(g.x>1.5&&g.y>.5&&g.y<1.5){                   /* the seal comes down and stops just above the wax */
    float k=1.-ss(.24,.60,p),r=k*.10;vec2 pv=vec2(60.,-60.),s=q+vec2(k*10.,k*58.);
    s=pv+mat2(cos(r),-sin(r),sin(r),cos(r))*(s-pv);
    float m=M1(s);vec3 bg=B3(q);
    vec2 u=(q-vec2(268.,226.+k*6.))/vec2(66.+k*30.,26.+k*16.);
    float sh=exp(-dot(u,u))*mix(.55,.22,k);
    vec3 lit=mix(O3(q),bg,ss(0.,.10,k));                /* resting state is the untouched photograph */
    lit*=1.-sh*ss(0.,.10,k);
    col=mix(lit,O3(s)*(1.+.10*k),m);
  }else if(g.x>1.5&&g.y>1.5){                           /* the dome draws itself */
    float m=M1(q);vec2 z=(q-vec2(140.,130.))/vec2(125.,115.);float bulge=exp(-dot(z,z));
    vec2 s=q-vec2(bulge*(p-.62)*20.,-bulge*(p-.62)*5.)*m*ss(.4,.62,p);
    vec3 paper=B3(q);vec3 line=clamp(O3(s)/max(B3(s),.02),0.,1.12);
    float up=1.-clamp((q.y+q.x*.18-40.)/370.,0.,1.);
    float T=.22+up*.36+(n(q*.03)-.5)*.10+(n(q*.16)-.5)*.05;
    float on=ss(T,T+.075,p),fresh=on*(1.-ss(T+.06,T+.2,p));
    line=mix(vec3(1.),line,mix(.10,1.,on));line=pow(line,vec3(1.+fresh*.7));
    col=mix(O3(q),paper*line,m);
  }
  c=vec4(col,1.);
}`,VS=`#version 300 es
in vec2 a;out vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}`;

  function load(u){return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i)};i.onerror=no;i.src=u})}
  var files=null,box=null;
  function init(){
    var b=document.querySelector('.board');
    if(!b||b.closest('x-dc'))return setTimeout(init,80);
    if(b===box)return;box=b;
    new IntersectionObserver(function(e,o){if(!e.some(function(x){return x.isIntersecting}))return;o.disconnect();
      files=files||Promise.all(['world','base','mask'].map(function(n){return load('/art/svolta-'+n+'.webp')}));
      files.then(function(f){start(b,f)}).catch(function(){});
    },{rootMargin:'900px'}).observe(b);
  }
  function start(b,f){
    var c=document.createElement('canvas'),g=c.getContext('webgl2',{alpha:false,antialias:false});if(!g)return;
    function sh(t,s){var x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(x));return x}
    var P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,VS));g.attachShader(P,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(P);
    if(!g.getProgramParameter(P,g.LINK_STATUS))return;g.useProgram(P);
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
    var a=g.getAttribLocation(P,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
    f.forEach(function(im,i){g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im);g.generateMipmap(g.TEXTURE_2D);
      g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
      g.uniform1i(g.getUniformLocation(P,'OBM'[i]),i)});
    var up=g.getUniformLocation(P,'p'),ut=g.getUniformLocation(P,'t'),x,run=false,last=0;
    /* 0 as the board enters from below, 1 as it leaves at the top */
    function where(){var r=b.getBoundingClientRect();return Math.min(1,Math.max(0,(innerHeight-r.top)/(innerHeight+r.height)))}
    function draw(){g.viewport(0,0,c.width,c.height);g.uniform1f(up,x);g.uniform1f(ut,x*21);g.drawArrays(g.TRIANGLES,0,3);b.dataset.p=x.toFixed(3)}
    function size(){var w=Math.min(1254,Math.round(b.clientWidth*Math.min(2,devicePixelRatio||1)));if(w&&c.width!==w){c.width=c.height=w}draw()}
    function frame(now){var dt=Math.min(.05,Math.max(0,now-last)/1000),to=where();last=now;x+=(to-x)*(1-Math.exp(-dt*4.5));   /* eases in and settles after the scroll stops */
      if(Math.abs(to-x)<.0004)x=to;draw();if(x!==to&&b.isConnected)requestAnimationFrame(frame);else{run=false;if(!b.isConnected)init()}}
    function go(){if(!b.isConnected){box=null;removeEventListener('scroll',go);return init()}var r=b.getBoundingClientRect();if(run||r.bottom<-200||r.top>innerHeight+200)return;run=true;last=performance.now();requestAnimationFrame(frame)}
    c.setAttribute('aria-hidden','true');c.addEventListener('webglcontextlost',function(){c.remove()});
    x=where();size();b.appendChild(c);addEventListener('scroll',go,{passive:true});addEventListener('resize',function(){size();go()});
  }
  init();
})();
