/* Art and Creative Direction: the walking man's wings open slightly as the visitor scrolls */
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var VS='#version 300 es\nin vec2 a;out vec2 q;void main(){q=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}',
  FS=`#version 300 es
precision highp float;uniform sampler2D T,M;uniform float o;in vec2 q;out vec4 c;const vec2 R=vec2(1956.,818.);
vec2 turn(vec2 v,float a){float s=sin(a),k=cos(a);return vec2(v.x*k-v.y*s,v.x*s+v.y*k);}
/* folded = drawn pose swung down from the shoulder and drawn in; the tip travels last */
vec2 wing(vec2 p,vec2 j,float side){vec2 v=(p-j)*vec2(side,1.);float d=length(v)/960.,f=1.-smoothstep(0.,1.,clamp(o*1.35-d*.35,0.,1.));
  v=turn(v,-f*(.09+.17*smoothstep(0.,1.,d)));v.x/=1.-.15*f*smoothstep(.0,.35,d);return j+v*vec2(side,1.);}
void main(){vec2 p=q*R;bool L=p.x<978.;vec2 g=L?wing(p,vec2(904.,296.),-1.):wing(p,vec2(1056.,296.),1.);
  vec4 w=(L?g.x<980.:g.x>976.)?texture(T,g/R):vec4(0.);if(g.x<0.||g.x>R.x||g.y<0.||g.y>R.y)w=vec4(0.);
  vec4 m=texture(M,p/R);c=m+w*(1.-m.a);}`;
  function load(u){return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i)};i.onerror=no;i.src=u})}
  var box=null;
  function init(){
    var s=document.querySelector('.walker');if(!s||s.closest('x-dc'))return setTimeout(init,80);if(s===box)return;box=s;
    Promise.all([load('/art/walker-wings.webp'),load('/art/walker-man.webp')]).then(function(f){
      var c=document.createElement('canvas'),g=c.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false}),img=s.querySelector('img');if(!g)return;
      c.width=1956;c.height=818;c.setAttribute('aria-hidden','true');
      function mk(t,z){var o=g.createShader(t);g.shaderSource(o,z);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(o));return o}
      var P=g.createProgram();g.attachShader(P,mk(g.VERTEX_SHADER,VS));g.attachShader(P,mk(g.FRAGMENT_SHADER,FS));g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))return;g.useProgram(P);
      g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);var a=g.getAttribLocation(P,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
      f.forEach(function(i,n){g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,i);
        [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]].forEach(function(k){g.texParameteri(g.TEXTURE_2D,k[0],k[1])})});
      g.uniform1i(g.getUniformLocation(P,'T'),0);g.uniform1i(g.getUniformLocation(P,'M'),1);var uo=g.getUniformLocation(P,'o'),x,run=false,last=0;
      function where(){var r=s.getBoundingClientRect(),top=r.top+scrollY<innerHeight*.5,v=top?.35+scrollY/(innerHeight*.3):(innerHeight*.72-r.top)/(innerHeight*.56);return Math.min(1,Math.max(0,v))}
      function draw(){g.viewport(0,0,1956,818);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.uniform1f(uo,x);g.drawArrays(g.TRIANGLE_STRIP,0,4);s.dataset.p=x.toFixed(3)}
      function frame(now){var dt=Math.min(.05,Math.max(0,now-last)/1000),to=where();last=now;x+=(to-x)*(1-Math.exp(-dt*2.8));if(Math.abs(to-x)<.0005)x=to;draw();if(x!==to&&s.isConnected)requestAnimationFrame(frame);else run=false}
      function go(){if(!s.isConnected){removeEventListener('scroll',go);box=null;return init()}var r=s.getBoundingClientRect();if(run||!c.isConnected||r.bottom<-100||r.top>innerHeight+100||where()===x)return;run=true;last=performance.now();requestAnimationFrame(frame)}
      c.addEventListener('webglcontextlost',function(){img.style.visibility='';c.remove()});
      x=where();draw();s.appendChild(c);img.style.visibility='hidden';addEventListener('scroll',go,{passive:true});addEventListener('resize',go);
    }).catch(function(){});
  }
  init();
})();
