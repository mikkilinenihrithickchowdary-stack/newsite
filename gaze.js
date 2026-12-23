/* Personal Institution: the eye opens as the visitor scrolls, with a slow wind in the cape and hair */
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  /* x, crease, upper lid edge, lower lid edge, in painting pixels */
  var LID=[[1165,418,446,448],[1200,392,437,450],[1228,372,430,449],[1262,348,401,450],[1300,325,391,457],[1340,320,391,464],[1380,328,397,474],[1420,348,413,481],[1460,372,438,486],[1500,400,473,491],[1530,424,493,495],[1560,450,512,512]];
  var VS='#version 300 es\nin vec2 a;out vec2 q;void main(){q=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}',
  FS=`#version 300 es
precision highp float;uniform sampler2D T,M,L;uniform float t,o,E;in vec2 q;out vec4 c;const vec2 R=vec2(1938.,811.);
vec2 wind(vec2 p){vec2 m=texture(M,p/R).rg,u=p/811.;float G=.65+.35*sin(t*.31+1.2*sin(t*.13));
  vec2 k=vec2(9.*sin(t*.6+u.x*5.+u.y*2.),15.*sin(t*.7+u.x*7.5-u.y*2.)+5.*sin(t*1.15+u.x*14.+u.y*5.))*m.r;
  vec2 h=vec2(7.*sin(t*.55+u.y*7.),8.*sin(t*.85+u.x*8.+u.y*3.))*m.g;return (k+h)*G*E;}
void main(){vec2 p=q*R,g=p;for(int i=0;i<4;i++)g=p-wind(mix(p,g,.8));
  float f=1.-o;vec2 b=(p-vec2(1430.,225.))/vec2(270.,80.);g.y-=9.*f*exp(-dot(b,b));       /* the brow lifts a little with the lid */
  vec4 l=texture(L,vec2((g.x-1160.)/400.,.5));float mid=smoothstep(1165.,1215.,g.x)*(1.-smoothstep(1500.,1560.,g.x));
  float C=l.r,U=l.g,D=l.b,d=max(D-U,0.)*.86*f*mid,edge=U+d;vec4 e=texture(T,g/R);
  if(d>.05&&g.y>C&&g.y<edge+1.5){float h=clamp((g.y-C)/(edge-C),0.,1.);vec4 s=texture(T,vec2(g.x,g.y-d*h*h*(3.-2.*h))/R);e=mix(s,e,smoothstep(edge-1.5,edge+1.5,g.y));}
  else if(d>.05&&g.y>=edge)e.rgb*=1.-.35*min(1.,d/20.)*exp(-(g.y-edge)/9.);                /* the lid's shadow on the eye */
  c=vec4(e.rgb,1.);}`;
  function load(u){return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i)};i.onerror=no;i.src=u})}
  var s=document.querySelector('.gaze');if(!s)return;
  Promise.all([load('/art/eye.webp'),load('/art/eye-wind.webp')]).then(function(f){
    var c=document.createElement('canvas'),g=c.getContext('webgl2',{alpha:false,antialias:false}),img=s.querySelector('img');if(!g)return;c.width=1938;c.height=811;c.setAttribute('aria-hidden','true');
    function sh(k,z){var x=g.createShader(k);g.shaderSource(x,z);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(x));return x}
    var P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,VS));g.attachShader(P,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))return;g.useProgram(P);
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);var a=g.getAttribLocation(P,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
    function tex(n,fl){g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,g.createTexture());[[g.TEXTURE_MIN_FILTER,fl],[g.TEXTURE_MAG_FILTER,fl],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]].forEach(function(k){g.texParameteri(g.TEXTURE_2D,k[0],k[1])})}
    f.forEach(function(i,n){tex(n,g.LINEAR);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,i)});
    /* smooth curve through the lid points, one value per painting pixel */
    var A=new Float32Array(400*4);for(var x=0;x<400;x++){var X=1160+x+.5,n=0;while(n<LID.length-2&&LID[n+1][0]<X)n++;var p0=LID[Math.max(0,n-1)],p1=LID[n],p2=LID[n+1],p3=LID[Math.min(LID.length-1,n+2)],w=p2[0]-p1[0],u=Math.min(1,Math.max(0,(X-p1[0])/w));
      for(var k=1;k<4;k++){var m1=(p2[k]-p0[k])/(p2[0]-p0[0])*w,m2=(p3[k]-p1[k])/(p3[0]-p1[0])*w,u2=u*u,u3=u2*u;A[x*4+k-1]=(2*u3-3*u2+1)*p1[k]+(u3-2*u2+u)*m1+(3*u2-2*u3)*p2[k]+(u3-u2)*m2}}
    tex(2,g.NEAREST);g.texImage2D(g.TEXTURE_2D,0,g.RGBA32F,400,1,0,g.RGBA,g.FLOAT,A);
    var U=function(n){return g.getUniformLocation(P,n)},ut=U('t'),uo=U('o'),ue=U('E');g.uniform1i(U('T'),0);g.uniform1i(U('M'),1);g.uniform1i(U('L'),2);
    var o=0,run=false,last=0,t=0;
    /* starts nearly closed; fully open when the painting sits in the middle of the screen */
    function where(){var r=s.getBoundingClientRect(),v=(innerHeight*.78-(r.top+r.height*.5))/(innerHeight*.34);v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)}
    function draw(){var e=Math.min(1,t/4);g.viewport(0,0,1938,811);g.uniform1f(ut,t+3);g.uniform1f(ue,e*e*(3-2*e));g.uniform1f(uo,o);g.drawArrays(g.TRIANGLE_STRIP,0,4);s.dataset.p=o.toFixed(3)}
    function frame(now){if(!run)return;var dt=Math.min(.05,Math.max(0,now-last)/1000);last=now;t+=dt;o+=(where()-o)*(1-Math.exp(-dt*2.4));draw();requestAnimationFrame(frame)}
    c.addEventListener('webglcontextlost',function(){run=false;img.style.visibility='';c.remove()});
    o=where();draw();s.appendChild(c);img.style.visibility='hidden';
    new IntersectionObserver(function(e){var v=e[e.length-1].isIntersecting&&c.isConnected;if(v&&!run){run=true;last=performance.now();requestAnimationFrame(frame)}else if(!v)run=false},{rootMargin:'80px'}).observe(s);
  }).catch(function(){});
})();
