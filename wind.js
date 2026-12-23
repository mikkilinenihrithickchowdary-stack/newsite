/* Slow wind for the Ideal Day figure: hair, coat and the sea inside it. The body never moves.
   mask: red = hair, green = coat, blue = sea */
window.windFigure=function(tex,mask,scale){
  var VS='#version 300 es\nin vec2 a;out vec2 q;void main(){q=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}',
  FS=`#version 300 es
precision highp float;uniform sampler2D T,M;uniform vec2 R;uniform float t,S,E;in vec2 q;out vec4 c;
/* cloth and hair: a slow wave that travels away from where it is attached; gusts swell and fade */
vec2 wind(vec2 p,float t){
  vec3 m=texture(M,p/R).rgb;vec2 u=p/S/vec2(484.,837.);float G=.62+.38*sin(t*.31+1.2*sin(t*.13));
  vec2 h=vec2(11.*sin(t*.55-u.y*6.),24.*(sin(t*.85-u.x*5.2)+.34*sin(t*1.35-u.x*9.+u.y*14.)))*m.r;
  vec2 k=vec2(7.+21.*sin(t*.66-u.y*4.2)+6.*sin(t*1.1-u.y*11.-u.x*4.),8.*sin(t*.58-u.x*6.))*m.g;
  return (h+k)*G*S*E;}
void main(){vec4 s=vec4(0.);vec2 p=q*R;
  for(int i=0;i<5;i++){float z=t-float(i)*.035;                                   /* open shutter: each frame blends into the next */
    vec2 g=p-wind(p,z);g=p-wind(mix(p,g,.5),z);
    vec2 u=g/S/vec2(484.,837.);float o=texture(M,g/R).b,d=smoothstep(.585,.80,u.y);
    g+=o*S*E*(.35+d)*vec2(4.2*sin(u.y*85.-z*.95)+2.6*sin(u.y*150.+u.x*18.+z*.7),2.4*sin(u.x*26.+z*.75+u.y*20.))*smoothstep(.575,.60,u.y);
    vec4 w=texture(T,g/R);
    w.rgb*=1.+o*.10*E*sin(u.y*60.-u.x*14.-z*.8)*step(.585,u.y);
    s+=w;}
  c=s/5.;}`;
  function load(u){return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i)};i.onerror=no;i.src=u})}
  return Promise.all([load(tex),load(mask)]).then(function(f){
    var w=f[0].naturalWidth,h=f[0].naturalHeight,c=document.createElement('canvas'),g=c.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});
    var out={el:f[0],w:w,h:h,draw:function(){}};if(!g)return out;
    c.width=w;c.height=h;
    function sh(t,s){var x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(x));return x}
    var P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,VS));g.attachShader(P,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))return out;g.useProgram(P);
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);var a=g.getAttribLocation(P,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
    f.forEach(function(i,n){g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,n==0);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,i);
      [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]].forEach(function(k){g.texParameteri(g.TEXTURE_2D,k[0],k[1])})});
    var U=function(n){return g.getUniformLocation(P,n)},ut=U('t'),ue=U('E');g.uniform1i(U('T'),0);g.uniform1i(U('M'),1);g.uniform2f(U('R'),w,h);g.uniform1f(U('S'),scale);
    out.el=c;out.live=true;out.draw=function(t){var e=Math.min(1,t/4);e=e*e*(3-2*e);g.viewport(0,0,w,h);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.uniform1f(ut,t+3);g.uniform1f(ue,e);g.drawArrays(g.TRIANGLE_STRIP,0,4)};
    c.addEventListener('webglcontextlost',function(){out.el=f[0];out.live=false;out.draw=function(){}});
    out.draw(0);return out;
  });
};
