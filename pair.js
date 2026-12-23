/* House of Svolta: tiles trade squares like chess pieces, the poster's acanthus turns on its stems. Scroll-driven only. */
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var W=1199,H=1312,X=[[2,246],[248,482],[484,715],[717,951],[953,1198]],Y=[[7,263],[265,513],[516,751],[754,994],[997,1283]];
  /* each pair of squares changes places; k: the path the leading piece takes. All of it resolves into the original arrangement */
  var MOVES=[[[0,0],[0,3],'rook'],[[3,0],[1,2],'bishop'],[[0,4],[3,4],'rook'],[[2,1],[3,2],'bishop'],[[4,1],[4,4],'rook'],[[1,1],[2,3],'knight'],[[0,1],[0,2],'king']],FROM=.2,GAP=.056,LONG=.15;
  function ease(x){x=Math.min(1,Math.max(0,x));return x*x*x*(x*(6*x-15)+10)}
  function slot(s){var x=X[s[1]],y=Y[s[0]];return [(x[0]+x[1])/2,(y[0]+y[1])/2,x[1]-x[0],y[1]-y[0]]}
  function mix(a,b,t){return a.map(function(v,i){return v+(b[i]-v)*t})}
  /* where the piece belonging to square "home" is, coming from "away" */
  function place(home,away,kind,e){
    var A=slot(away),B=slot(home);if(kind!='knight')return mix(A,B,e);
    var c=[B[0],A[1],B[2],A[3]],t=e*3;return t<2?mix(A,c,ease(t/2)*.999):mix(c,B,ease(t-2));   /* two along, one across */
  }
  function pieces(p){
    var o=[],moved={};
    MOVES.forEach(function(m,i){var t=(p-FROM-i*GAP)/LONG,e=m[2]=='knight'?Math.min(1,Math.max(0,t)):ease(t),lift=Math.sin(Math.PI*Math.min(1,Math.max(0,t)));
      moved[m[0]]=moved[m[1]]=1;
      o.push({id:m[0],at:place(m[0],m[1],m[2]=='knight'?'x':m[2],m[2]=='knight'?ease(t):e),up:0,busy:t>0&&t<1?1:0});
      o.push({id:m[1],at:place(m[1],m[0],m[2],e),up:lift*lift*(3-2*lift),busy:t>0&&t<1?2:0})});
    for(var r=0;r<5;r++)for(var c=0;c<5;c++)if(!moved[[r,c]])o.push({id:[r,c],at:slot([r,c]),up:0,busy:0});
    return o;
  }
  var VS=`#version 300 es
in vec2 a;uniform vec4 at;uniform vec2 pad;out vec2 q;
void main(){q=a*(at.zw*.5+pad);vec2 P=at.xy+q;gl_Position=vec4(P.x/1199.*2.-1.,1.-P.y/1312.*2.,0.,1.);}`,
  FS=`#version 300 es
precision highp float;uniform sampler2D T;uniform vec4 at,home;uniform vec2 vel;uniform float up,mode;in vec2 q;out vec4 c;
float box(vec2 p,vec2 h,float r,float f){vec2 d=abs(p)-h+r;return 1.-smoothstep(-f,f,length(max(d,0.))+min(max(d.x,d.y),0.)-r);}
void main(){vec2 h=at.zw*.5;
  if(mode<.5){vec2 P=at.xy+q;vec3 g=texture(T,P/vec2(1199.,1312.)).rgb;c=vec4(g,1.);return;}                 /* the tray */
  if(mode<1.5){float b=box(q,h-3.,9.,2.);c=vec4(vec3(.065,.044,.028)*b,b);return;}                            /* an empty square */
  if(mode<2.5){float s=box(q-vec2(7.,15.)*up,h,16.,4.+26.*up)*.62*up;c=vec4(0.,0.,0.,s);return;}              /* shadow under a lifted piece */
  vec4 s=vec4(0.);float z=1.+.055*up;
  for(int i=0;i<11;i++){float k=(float(i)/10.-.5);vec2 p=(q-vel*k)/z;float b=box(p,h,7.,1.1);                   /* blur follows the true path of travel */
    if(b>0.){vec2 u=home.xy+p/h*home.zw*.5;s+=vec4(texture(T,u/vec2(1199.,1312.)).rgb*(1.+.10*up),1.)*b;}}
  c=s/11.;
}`;
  function tiles(img){
    var c=document.createElement('canvas'),g=c.getContext('webgl2',{alpha:false,antialias:false});if(!g)return null;
    function sh(t,s){var x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(x));return x}
    var P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,VS));g.attachShader(P,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))return null;g.useProgram(P);
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);var a=g.getAttribLocation(P,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
    g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,img);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
    g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
    var U={};['at','home','vel','up','mode','pad'].forEach(function(n){U[n]=g.getUniformLocation(P,n)});
    function quad(mode,at,home,vel,up,pad){g.uniform1f(U.mode,mode);g.uniform4fv(U.at,at);g.uniform4fv(U.home,home||at);g.uniform2f(U.vel,vel[0],vel[1]);g.uniform1f(U.up,up);g.uniform2f(U.pad,pad[0],pad[1]);g.drawArrays(g.TRIANGLE_STRIP,0,4)}
    return {c:c,draw:function(p,was){
      g.viewport(0,0,c.width,c.height);quad(0,[W/2,H/2,W,H],null,[0,0],0,[0,0]);
      var now=pieces(p),old=pieces(was),i;
      now.forEach(function(t){if(t.busy)quad(1,slot(t.id),null,[0,0],0,[4,4])});
      for(var level=0;level<3;level++)for(i=0;i<now.length;i++){var t=now[i];if(t.busy!==level)continue;
        var v=[t.at[0]-old[i].at[0],t.at[1]-old[i].at[1]],l=Math.hypot(v[0],v[1]),k=l>70?70/l:1;v=[v[0]*k,v[1]*k];
        if(t.up>0)quad(2,t.at,null,[0,0],t.up,[70,70]);
        quad(3,t.at,slot(t.id),v,t.up,[Math.abs(v[0])+20,Math.abs(v[1])+20]);
      }}};
  }
  /* left, top, right, bottom, stem x, stem y, swing in degrees (poster is 1024 by 1536) */
  var LEAF=[[4,4,395,412,34,34,4.2],[629,4,1020,412,990,34,-4.2],[4,1140,392,1530,34,1502,-4.2],[632,1140,1020,1530,990,1502,4.2],[440,14,584,158,512,30,5],[440,584,584,676,512,668,-5],[235,618,440,882,372,758,5.5],[584,618,789,882,652,758,-5.5],[255,1010,450,1165,440,1108,-5],[574,1010,769,1165,584,1108,5],[450,1095,574,1242,512,1108,5]];
  function poster(b){
    var img=b.querySelector('img'),els=LEAF.map(function(l,i){var e=document.createElement('i'),w=l[2]-l[0],h=l[3]-l[1];e.setAttribute('aria-hidden','true');
      e.style.cssText='position:absolute;left:'+l[0]/10.24+'%;top:'+l[1]/15.36+'%;width:'+w/10.24+'%;height:'+h/15.36+'%;background:url(/art/svolta-petals.webp) '+l[0]/(1024-w)*100+'% '+l[1]/(1536-h)*100+'%/'+1024/w*100+'% '+1536/h*100+'% no-repeat;transform-origin:'+(l[4]-l[0])/w*100+'% '+(l[5]-l[1])/h*100+'%;will-change:transform'+(i==2?';clip-path:polygon(0 0,40% 0,40% 10%,100% 10%,100% 100%,0 100%)':i==3?';clip-path:polygon(100% 0,60% 0,60% 10%,0 10%,0 100%,100% 100%)':'');return e});   /* lower corners: leave out the window's leaf tips */
    img.src='/art/svolta-paper.webp';els.forEach(function(e){b.appendChild(e)});
    return function(p){var u=Math.min(1,Math.max(0,(p-.1)/.8));u=u*u*(3-2*u);els.forEach(function(e,i){e.style.transform='rotate('+(LEAF[i][6]*Math.sin(Math.PI*2*u-(i>4?.35:0)*Math.sin(Math.PI*u))).toFixed(3)+'deg)'})};
  }
  function load(u){return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i)};i.onerror=no;i.src=u})}
  var box=null;
  function init(){
    var b=document.querySelector('.pair');if(!b||b.closest('x-dc'))return setTimeout(init,80);if(b===box)return;box=b;
    new IntersectionObserver(function(e,o){if(!e.some(function(x){return x.isIntersecting}))return;o.disconnect();
      Promise.all(['tiles','paper','petals'].map(function(n){return load('/art/svolta-'+n+'.webp')})).then(function(f){start(b,f)}).catch(function(){});
    },{rootMargin:'900px'}).observe(b);
  }
  function start(b,f){
    var T=b.querySelector('.tiles'),t=tiles(f[0]),leaf=poster(b.querySelector('.poster')),x,was,run=false,last=0;
    function where(){var r=b.getBoundingClientRect();return Math.min(1,Math.max(0,(innerHeight-r.top)/(innerHeight+r.height)))}
    function draw(){if(t)t.draw(x,was);leaf(x);b.dataset.p=x.toFixed(3)}
    function size(){if(t){var w=Math.min(W,Math.round(T.clientWidth*Math.min(2,devicePixelRatio||1)));if(w&&t.c.width!==w){t.c.width=w;t.c.height=Math.round(w*H/W)}}draw()}
    function frame(now){var dt=Math.min(.05,Math.max(0,now-last)/1000),to=where();last=now;was=x;x+=(to-x)*(1-Math.exp(-dt*5));if(Math.abs(to-x)<.0003)x=to;draw();
      if((x!==to||was!==x)&&b.isConnected)requestAnimationFrame(frame);else{run=false;if(!b.isConnected)init()}}
    function go(){if(!b.isConnected){box=null;removeEventListener('scroll',go);return init()}var r=b.getBoundingClientRect();if(run||r.bottom<-200||r.top>innerHeight+200)return;run=true;last=performance.now();requestAnimationFrame(frame)}
    x=was=where();if(t){t.c.setAttribute('aria-hidden','true');t.c.addEventListener('webglcontextlost',function(){t.c.remove()});T.appendChild(t.c)}size();
    addEventListener('scroll',go,{passive:true});addEventListener('resize',function(){size();go()});
  }
  init();
})();
