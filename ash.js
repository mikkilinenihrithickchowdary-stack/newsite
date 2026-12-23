/* Concept to Distribution: blood leaves the ember like mercury. One thread sinks for half a minute, curls into a golden spiral,
   and at every quarter turn a smaller one (1/phi) buds the other way. Then surface tension draws every curl into the bead at its heart, and the beads sink away */
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var PHI=1.618034,B=Math.log(PHI)/(Math.PI/2),HANG=3,FALL=25,CYCLE=52,LIFE=62,box=null;
  function e(t){t=t<0?0:t>1?1:t;return t*t*t*(t*(6*t-15)+10)}
  function inv(v){var a=0,b=1,m,i;for(i=0;i<18;i++){m=(a+b)/2;if(e(m)<v)a=m;else b=m}return (a+b)/2}
  /* the figure for a first curl of radius 1, starting at 0,0 and heading down: radius of curvature shrinks by phi each quarter turn */
  function curl(list,x,y,h,R,dir,depth,from,at){
    var L=R*(1-Math.pow(PHI,-(depth?6:8)))/B,n=Math.max(24,Math.ceil(L/.012)),ds=L/n,b={p:[[x,y]],L:L,from:from,at:at,d:depth},turn=0,q=1,i,r;list.push(b);
    if(!depth)curl(list,x,y,h,R/PHI,-dir,1,b,0);
    for(i=1;i<=n;i++){r=R-B*ds*i;h+=dir*ds/r;turn+=ds/r;x+=Math.cos(h)*ds;y+=Math.sin(h)*ds;b.p.push([x,y]);
      if(turn>q*Math.PI/2){q++;if(depth<3&&r/PHI>.085)curl(list,x,y,h,r/PHI,-dir,depth+1,b,ds*i)}}
    return list}
  var VP='#version 300 es\nin vec4 a;uniform vec2 S;uniform float K;out float w;void main(){w=a.w;gl_Position=vec4(a.x/S.x*2.-1.,1.-a.y/S.y*2.,0,1);gl_PointSize=a.z*4.*K+1.;}',
   FP='#version 300 es\nprecision highp float;in float w;out vec4 o;void main(){vec2 d=gl_PointCoord*2.-1.;float k=max(0.,1.-dot(d,d));o=vec4(w*k*k*k);}',
   VS='#version 300 es\nin vec4 a;void main(){gl_Position=vec4(a.xy,0,1);}',
   FS='#version 300 es\nprecision highp float;uniform sampler2D T;out vec4 o;float f(ivec2 p){return texelFetch(T,clamp(p,ivec2(0),textureSize(T,0)-1),0).r;}'+
   'void main(){ivec2 p=ivec2(gl_FragCoord.xy);float c=f(p);vec2 g=vec2(f(p+ivec2(1,0))-f(p-ivec2(1,0)),f(p+ivec2(0,1))-f(p-ivec2(0,1)))*.5;float m=length(g);'+
   'float a=clamp((c-.4219)/max(m,.02)+.5,0.,1.);if(a<=0.){o=vec4(0);return;}float z=clamp((c-.4219)/.6,0.,1.);float l=dot(-g/max(m,1e-4),normalize(vec2(-.6,.8)))*smoothstep(0.,.12,m);'+
   'vec3 k=mix(vec3(.33,.035,.02),vec3(.56,.07,.035),z);k*=1.+.35*l;k+=vec3(.75,.42,.34)*smoothstep(.45,.95,l)*smoothstep(.10,.4,z)*(1.-smoothstep(.55,.95,z))*.75;a*=.92;o=vec4(k*a,a);}';
  /* while the blood falls the hand keeps tipping forward, six degrees in one slow pour; when the last beads sink it eases back up.
     Its shadows lean the other way, as if the light had moved */
  function lean(t){var c=t%CYCLE;if(c<HANG)c+=CYCLE;return c<42?.5-.5*Math.cos((c-HANG)/(42-HANG)*Math.PI):.5+.5*Math.cos((c-42)/(CYCLE+HANG-42)*Math.PI)}
  /* the cigarette. Three drawn strokes of smoke, each a line with a thickness, in the drawing's own pixels from the ember up.
     They sway in slow travelling waves, leave fading echoes of where they just were, and now and then a tip peels off and climbs away */
  var SM=[[[1001.0,414.0,0.0],[997.4,408.0,1.7],[992.7,399.9,3.5],[988.0,390.6,5.9],[983.1,381.4,7.8],[978.3,372.2,9.1],[974.4,362.5,9.9],[971.1,352.6,9.8],[967.7,342.7,9.3],[964.6,332.4,10.0],[962.7,321.8,12.3],[962.1,310.9,14.5],[962.4,299.7,15.7],[963.4,288.2,15.7],[964.9,276.4,14.6],[966.5,264.4,13.0],[968.1,252.5,11.2],[968.9,240.7,9.9],[968.3,229.4,9.4],[966.5,218.4,9.9],[964.2,207.9,10.7],[960.9,197.8,11.2],[956.6,188.2,11.4],[951.2,179.1,11.5],[944.1,170.7,11.4],[934.8,163.4,10.9],[923.5,157.4,9.5],[911.2,153.5,7.0],[898.9,151.9,4.4],[887.3,151.4,2.7],[877.4,151.2,1.3],[870.0,151.0,0.0]],[[1047.0,430.0,0.0],[1040.7,424.6,1.0],[1032.2,417.7,1.8],[1022.7,409.9,2.4],[1013.6,401.2,3.3],[1005.8,391.1,5.0],[1000.0,380.0,6.6],[995.6,368.5,7.2],[992.3,356.7,7.6],[990.4,344.5,8.4],[990.0,331.8,9.5],[991.0,318.7,10.7],[993.4,305.5,12.0],[997.1,292.6,12.9],[1001.7,280.0,13.1],[1006.2,267.8,12.9],[1009.9,255.9,12.9],[1012.8,244.1,13.2],[1015.0,232.1,13.6],[1016.1,219.6,13.9],[1015.6,206.6,13.9],[1013.4,192.9,13.3],[1009.6,178.9,12.2],[1004.6,165.2,10.3],[998.9,152.5,8.1],[993.4,141.0,6.3],[988.1,130.1,5.0],[982.7,119.4,3.9],[977.2,108.8,3.0],[971.9,98.3,2.1],[967.0,89.0,1.1],[963.0,82.0,0.0]],[[1028.0,399.0,0.0],[1028.3,393.1,3.7],[1025.2,385.2,5.3],[1021.2,375.7,6.0],[1019.0,365.8,6.7],[1018.4,355.6,7.3],[1018.6,345.1,8.1],[1020.0,334.4,9.6],[1023.4,324.1,12.4],[1028.9,314.5,15.4],[1035.8,305.8,16.4],[1043.4,297.7,15.7],[1050.0,289.7,15.3],[1055.4,281.4,15.5],[1059.7,272.6,15.7],[1062.6,263.3,16.2],[1064.0,253.4,17.0],[1064.1,242.9,17.8],[1063.0,232.0,18.2],[1060.9,220.9,18.0],[1058.4,209.6,17.3],[1055.0,198.3,15.9],[1050.2,187.0,13.4],[1044.6,176.3,10.5],[1039.3,166.7,8.2],[1034.7,157.8,6.6],[1030.3,149.1,5.4],[1025.9,140.4,4.3],[1021.5,131.8,3.2],[1017.2,123.2,2.3],[1013.2,115.6,1.3],[1010.0,110.0,0.0]]],INK='104,11,1';
  function smoke(s,after){
    var c=document.createElement('canvas'),g=c.getContext('2d'),X0=740,Y0=-330,CW=520,CH=850,k=1,hw=1,hh=1,T=0;c.setAttribute('aria-hidden','true');c.style.position='absolute';after.after(c);
    function rnd(n){n=Math.sin(n*127.1+311.7)*43758.5453;return n-Math.floor(n)}
    function pose(P,i,T,tilt){var out=[],n=P.length-1,j,u,a,b,dx,dy,l,d,lift;
      for(j=0;j<=n;j++){u=j/n;a=P[Math.max(0,j-1)];b=P[Math.min(n,j+1)];dx=b[0]-a[0];dy=b[1]-a[1];l=Math.hypot(dx,dy)||1;
        d=46*Math.pow(u,1.35)*(Math.sin(4.4*u-1.05*T+i*.55)+.42*Math.sin(8.3*u-1.7*T+i*.8));lift=26*u*u*Math.sin(.62*T+i*.9);
        out.push([P[j][0]-dy/l*d+tilt*u*u*330,P[j][1]+dx/l*d*.55-lift,P[j][2]*(1+.24*Math.sin(6.2*u-1.5*T+i*2.4))])}
      return out}
    function ribbon(p,wide,col){var n=p.length-1,L=[],R=[],j,a,b,dx,dy,l,w;for(j=0;j<=n;j++){a=p[Math.max(0,j-1)];b=p[Math.min(n,j+1)];dx=b[0]-a[0];dy=b[1]-a[1];l=Math.hypot(dx,dy)||1;w=p[j][2]*wide;L.push([p[j][0]-dy/l*w,p[j][1]+dx/l*w]);R.push([p[j][0]+dy/l*w,p[j][1]-dx/l*w])}
      R.reverse();L=L.concat(R);g.fillStyle=col;g.beginPath();g.moveTo((L[0][0]+L[L.length-1][0])/2,(L[0][1]+L[L.length-1][1])/2);for(j=0;j<L.length;j++){a=L[j];b=L[(j+1)%L.length];g.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}g.fill()}
    /* a tip that has let go: a crescent that climbs, curls over and thins to nothing */
    function wisp(i,T,tilt){var PER=8.5,q=(T+i*2.83)/PER,m=Math.floor(q),a=(q-m)*PER,life=5.6;if(a>life||a<0)return null;var u=a/life,P=pose(SM[i],i,T-a,tilt),e=P[P.length-3],f=P[P.length-9],h=Math.atan2(e[1]-f[1],e[0]-f[0]),r=rnd(m*7+i),x=e[0],y=e[1],out=[],n=14,len=(70+50*r)*(.55+.6*Math.min(1,u*2)),turn=(r<.5?-1:1)*(.7+1.5*u),j,v,up=u*(250+60*r)*(.65+.35*u);
      h+=(-Math.PI/2-h)*Math.min(1,u*1.6);x+=Math.sin(a*1.1+i*2)*26*u;y-=up;
      for(j=0;j<=n;j++){v=j/n-.5;out.push([x+Math.cos(h+turn*v)*len*v,y+Math.sin(h+turn*v)*len*v,Math.sin(Math.PI*j/n)*8.5*Math.min(1,a/.9)*Math.pow(1-u,.8)])}return out}
    /* the ember: heat breathes in and out, creeps along the paper, and single grains crackle */
    var EM=[[909,366],[952,377],[986,398],[1002,412],[999,440],[978,474],[930,456],[886,428],[896,396]],grain=[];for(var z=0;z<54;z++){var u=rnd(z+1),v=rnd(z+61);grain.push([900+u*88-(v-.5)*34,394+u*42+(v-.5)*50,1.3+2.4*rnd(z+121),rnd(z+181)*40,2.5+6*rnd(z+241)])}
    function ember(T){
      var br=.5-.5*Math.cos(T*6.2832/7.5);br=br*br*(3-2*br);g.save();g.beginPath();EM.forEach(function(p,j){j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.closePath();g.clip();
      g.fillStyle='rgba(70,12,2,'+(.42*(1-br)).toFixed(3)+')';g.fillRect(870,340,150,150);
      var at=(T/15)%1,cx=990-at*92,cy=440-at*42,al=Math.sin(Math.PI*at)*(.35+.5*br),w=g.createLinearGradient(cx-26,cy-12,cx+26,cy+12);w.addColorStop(0,'rgba(255,120,20,0)');w.addColorStop(.45,'rgba(255,196,70,'+al.toFixed(3)+')');w.addColorStop(.6,'rgba(255,226,110,'+al.toFixed(3)+')');w.addColorStop(1,'rgba(255,90,10,0)');g.fillStyle=w;g.fillRect(870,340,150,150);
      grain.forEach(function(q){var f=((T+q[3])%q[4])/q[4],b=f<.06?f/.06:Math.max(0,1-(f-.06)/.34);if(b<=.02)return;g.fillStyle='rgba(255,'+(110+95*b|0)+','+(16+54*b|0)+','+(b*(.5+.5*br)).toFixed(3)+')';g.beginPath();g.arc(q[0],q[1],q[2]*(.6+.6*b),0,6.2832);g.fill()});
      g.restore();
      for(var i=0;i<3;i++){var P=5.3+i*1.7,q=T/P+i*.37,m=Math.floor(q),a=(q-m)*P,r=rnd(m*13+i*5);if(a>1.5)continue;var u=a/1.5,x=950+40*r+Math.sin(a*4+r*9)*7+(r-.5)*50*u,y=398+16*r-95*u*(1.25-.25*u);g.strokeStyle='rgba(255,'+(210-110*u|0)+',70,'+((1-u)*.95).toFixed(3)+')';g.lineWidth=2.6*(1-.6*u);g.lineCap='butt';g.beginPath();g.moveTo(x,y);g.lineTo(x-(r-.5)*5,y+9*(1-u)+2);g.stroke()}}
    return {fit:function(x,y,w,h){hw=w;hh=h;var f=w/1900;k=Math.min(2,devicePixelRatio||1)*f;c.width=Math.ceil(CW*k);c.height=Math.ceil(CH*k);c.style.left=(x+X0*f)+'px';c.style.top=(y+Y0*f)+'px';c.style.width=CW*f+'px';c.style.height=CH*f+'px';c.style.transformOrigin=(1.04*w-X0*f)+'px '+(.9*h-Y0*f)+'px'},
      draw:function(dt,a,x){T+=dt;c.style.transform='translateX('+(x/100*hw).toFixed(2)+'px) rotate('+a.toFixed(4)+'deg)';
        g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.setTransform(k,0,0,k,-X0*k,-Y0*k);var tilt=-a*Math.PI/180*.8,i,j,p,al;ember(T);
        for(j=5;j>0;j--)for(i=0;i<3;i++){al='rgba('+INK+','+(.30-.048*j).toFixed(3)+')';p=pose(SM[i],i,T-j*.20,tilt);p.forEach(function(q,n){q[1]-=j*5*n/p.length});ribbon(p,1-.09*j,al);p=wisp(i,T-j*.17,tilt);if(p)ribbon(p,1-.1*j,al)}
        for(i=0;i<3;i++){ribbon(pose(SM[i],i,T,tilt),1,'rgb('+INK+')');p=wisp(i,T,tilt);if(p)ribbon(p,1,'rgb('+INK+')')}}}}
  function init(){
    var s=document.querySelector('.giant');if(!s||s.closest('x-dc'))return setTimeout(init,80);if(s===box)return;box=s;
    var hand=s.querySelector('.h'),clean=new Image();clean.onload=function(){
      var c=document.createElement('canvas'),g=c.getContext('webgl2',{antialias:false,premultipliedAlpha:true});if(!g||!(g.getExtension('EXT_color_buffer_float')||g.getExtension('EXT_color_buffer_half_float')))return;
      function prog(v,f){var p=g.createProgram();[[v,g.VERTEX_SHADER],[f,g.FRAGMENT_SHADER]].forEach(function(z){var h=g.createShader(z[1]);g.shaderSource(h,z[0]);g.compileShader(h);g.attachShader(p,h)});g.bindAttribLocation(p,0,'a');g.linkProgram(p);return g.getProgramParameter(p,g.LINK_STATUS)?p:null}
      var P=prog(VP,FP),Q=prog(VS,FS);if(!P||!Q)return;
      c.setAttribute('aria-hidden','true');c.style.position='absolute';hand.src=clean.src;
      var sh=document.createElement('div'),si=new Image(),m='url(/art/giant-skin.webp) 0 0/100% 100% no-repeat',hx=0,hy=0,hw=1,hh=1,ex=0,ey=0;sh.setAttribute('aria-hidden','true');sh.style.cssText='position:absolute;overflow:hidden;mix-blend-mode:multiply;-webkit-mask:'+m+';mask:'+m;si.alt='';si.src='/art/giant-shade.webp';si.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%';sh.appendChild(si);hand.after(sh);var air=smoke(s,sh),dt=0;
      hand.style.transformOrigin=sh.style.transformOrigin='104% 90%';s.appendChild(c);
      function tilt(){var v=lean(t),a=2-6*v,z=a/3.6,x=.6+.36*Math.max(0,-a),r=a*Math.PI/180,q='translateX('+x.toFixed(4)+'%) rotate('+a.toFixed(4)+'deg)',dx=(.519-1.04)*hw,dy=(.322-.90)*hh;hand.style.transform=sh.style.transform=q;si.style.transform='translate('+(-1.1*z).toFixed(4)+'%,'+(2*z).toFixed(4)+'%) rotate('+(-3.4*z).toFixed(4)+'deg)';
        ex=dx*Math.cos(r)-dy*Math.sin(r)-dx+x/100*hw;air.draw(dt,a,x);dt=0;ey=dx*Math.sin(r)+dy*Math.cos(r)-dy}
      var tex=g.createTexture(),fb=g.createFramebuffer(),vb=g.createBuffer(),quad=g.createBuffer(),uS=g.getUniformLocation(P,'S'),uK=g.getUniformLocation(P,'K');
      g.bindBuffer(g.ARRAY_BUFFER,quad);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,0,0,3,-1,0,0,-1,3,0,0]),g.STATIC_DRAW);g.enableVertexAttribArray(0);
      var rootL=0,rootP=1,N=[],Z=[],out=null,w=1,h=1,k=1,t=HANG+4,last=0,run=false;
      function fit(){
        hand.style.transform='none';var b=s.getBoundingClientRect(),q=hand.getBoundingClientRect();hx=q.left-b.left;hy=q.top-b.top;hw=q.width;hh=q.height;sh.style.left=hx+'px';sh.style.top=hy+'px';sh.style.width=hw+'px';sh.style.height=hh+'px';air.fit(hx,hy,hw,hh);tilt();if(!b.width||!q.width)return;
        var U=Math.max(q.width/900,.5),X=q.left-b.left+q.width*.519,Y=q.top-b.top+q.height*.322,edge=Y+q.height*.335,floor=b.height*.96,words=[],best=null;
        s.parentNode.querySelectorAll(':scope>.hd *,:scope>.n,:scope>.n *').forEach(function(n){if(n.closest('.giant'))return;var r=n.getBoundingClientRect();if(r.width&&r.height)words.push([r.left-b.left-16,r.top-b.top-16,r.right-b.left+16,r.bottom-b.top+16])});
        [1,-1].forEach(function(dir){var F=curl([],0,0,Math.PI/2,1,-dir,0,null,0),x0=9,x1=-9,y0=9,y1=-9;F.forEach(function(z){z.p.forEach(function(p){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])})});
          for(var R=Math.min(130*U,(floor-Y)*.36);R>10;R*=.96){
            for(var bottom=floor;bottom-(y1-y0)*R>edge-R*.2;bottom-=12){var oy=bottom-y1*R,A=[X+x0*R,oy+y0*R,X+x1*R,bottom],hit=A[0]<6||A[2]>b.width-6||words.some(function(r){return (r[0]<A[2]&&r[2]>A[0]&&r[1]<A[3]&&r[3]>A[1])||(r[0]<X+8&&r[2]>X-8&&r[1]<oy&&r[3]>Y)});if(!hit){if(!best||R>best.R)best={R:R,oy:oy,F:F,A:A};return}}}});
        if(!best){N=[];Z=[];c.style.display='none';return}c.style.display='';
        var R=best.R,W0=Math.max(1.0,1.5*U),pad=10*W0,ox=Math.floor(Math.min(best.A[0],X-hw*.045)-pad),oy=Math.floor(Y-pad-hw*.045);k=Math.min(2,devicePixelRatio||1);
        w=Math.ceil(best.A[2]+pad)-ox;h=Math.ceil(best.A[3]+pad)-oy;c.style.left=ox+'px';c.style.top=oy+'px';c.style.width=w+'px';c.style.height=h+'px';c.width=Math.round(w*k);c.height=Math.round(h*k);
        g.bindTexture(g.TEXTURE_2D,tex);g.texImage2D(g.TEXTURE_2D,0,g.RGBA16F,c.width,c.height,0,g.RGBA,g.HALF_FLOAT,null);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST);
        g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,tex,0);
        N=[];Z=[];var stem=best.oy-Y,main=stem+best.F[0].L*R;
        best.F.forEach(function(f){f.off=f.d&&(f.from.off||f.L*R*B<5.5);if(f.off)return;
          var root=!f.d,pre=root?stem:0,L=f.L*R+pre,wd=Math.max(.62,W0*Math.pow(PHI,-.62*f.d)),t0=root?HANG:f.from.t0+f.from.T*inv((f.at*R+f.from.pre)/f.from.len),T=root?FALL:Math.max(6,FALL*.8*Math.sqrt(L/main)),step=Math.max(.45,wd*.5),n=Math.ceil(L/step),i,j,u,x,y,q=f.p.length-1;
          f.t0=t0;f.T=T;f.r0=root?30.5:Math.max(t0+T+.5,33.5+(3-f.d)*1.4);f.rT=root?17:10;f.len=L;f.pre=pre;if(root){rootL=L;rootP=stem}step=L/n;f.path=function(d){if(d<pre)return [X-ox+Math.sin(d/pre*Math.PI)*Math.sin(d/pre*6.283)*2.2*U,Y-oy+d];u=Math.min(1,(d-pre)/(L-pre))*q;j=Math.min(q-1,u|0);u-=j;return [X-ox+(f.p[j][0]+(f.p[j+1][0]-f.p[j][0])*u)*R,best.oy-oy+(f.p[j][1]+(f.p[j+1][1]-f.p[j][1])*u)*R]};
          for(i=0;i<=n;i++){x=f.path(i*step);N.push(x[0],x[1],wd*(root?1.12-.5*Math.pow(i/n,1.6):1-.42*i/n),t0+T*inv(i/n),i*step,step,f.r0,f.rT,L)}Z.push({f:f,w:wd})});
        out=new Float32Array((N.length/9+Z.length)*2*4);s.dataset.box=[Math.min(best.A[0],X),Y,Math.max(best.A[2],X)-Math.min(best.A[0],X),best.A[3]-Y].map(Math.round).join()}
      function draw(){
        var o=0;[t,t-CYCLE].forEach(function(v,copy){if(v<0||v>LIFE)return;var i,a,r,d,f;
          for(i=0;i<N.length;i+=9){a=v-N[i+3];if(a<=0)continue;
            var wd=N[i+2],d0=N[i+4],Tb=N[i+7],Lb=N[i+8],q=e((a-4)/12),x=6.2832*(d0-wd*7*e(a/30))/(wd*15);
            /* the tail lets go and runs after its bead */
            var gone=e((v-N[i+6])/Tb)*(Lb*1.02+8*wd)-8*wd,tail=e((d0-gone)/(8*wd));if(tail<=0)continue;
            /* two waves a golden ratio apart: swellings that never repeat evenly */
            r=wd*(.66+.34*e(a/2.4))*(1-.10*q)*(1+q*(.52*Math.cos(x)+.40*Math.cos(x*PHI+1.1)))*(.35+.65*tail)*Math.min(1,tail*3);if(r<.2)continue;
            var pull=Lb===rootL&&d0<rootP?1-e(d0/rootP):0;out[o++]=N[i]+ex*pull;out[o++]=N[i+1]+ey*pull;out[o++]=r;out[o++]=.6316*N[i+5]/r}
          Z.forEach(function(z){f=z.f;a=v-f.t0;var grow=f.d?e((a+1.2)/3.4):e((v-.2)/3.4);if(grow<=0)return;var u=e(a/f.T),b=f.path(u*f.len),got=e((v-f.r0)/f.rT);
            r=z.w*(1.25+.75*Math.sin(Math.PI*Math.min(1,Math.max(0,a/f.T)))+got*Math.min(2.1,.42*Math.cbrt(f.len/z.w)))*grow*(1-e((v-f.r0-f.rT-.5)/8));if(r<.3)return;var pl=f.d||u*f.len>rootP?0:1-e(u*f.len/rootP);out[o++]=b[0]+ex*pl;out[o++]=b[1]+got*z.w*2+ey*pl;out[o++]=r;out[o++]=1})});
        g.viewport(0,0,c.width,c.height);g.bindFramebuffer(g.FRAMEBUFFER,fb);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);
        if(o){g.useProgram(P);g.uniform2f(uS,w,h);g.uniform1f(uK,k);g.bindBuffer(g.ARRAY_BUFFER,vb);g.bufferData(g.ARRAY_BUFFER,out.subarray(0,o),g.DYNAMIC_DRAW);g.vertexAttribPointer(0,4,g.FLOAT,false,0,0);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);g.drawArrays(g.POINTS,0,o/4);g.disable(g.BLEND)}
        g.bindFramebuffer(g.FRAMEBUFFER,null);g.useProgram(Q);g.bindBuffer(g.ARRAY_BUFFER,quad);g.vertexAttribPointer(0,4,g.FLOAT,false,0,0);g.drawArrays(g.TRIANGLES,0,3);s.dataset.p=t.toFixed(1)}
      function frame(now){if(!run)return;dt=Math.min(.05,Math.max(0,now-last)/1000);t+=dt;last=now;if(t>=LIFE)t-=CYCLE;tilt();if(out)draw();requestAnimationFrame(frame)}
      fit();new ResizeObserver(fit).observe(s);if(document.fonts)document.fonts.ready.then(fit);
      new IntersectionObserver(function(x){var v=x[x.length-1].isIntersecting;if(v&&!run){run=true;last=performance.now();requestAnimationFrame(frame)}else if(!v)run=false}).observe(s);
    };clean.src='/art/giant-base.webp';
  }
  init();
})();
