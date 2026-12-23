/* Personal Institution: the Ideal Day score. Scrolling fills the week block by block; the score climbs and lifts the figure. */
(function(){
  var W=1000,H=1300,INK='#12100E',RED='#BE2F24';
  /* rows are three-hour blocks, columns Monday to Sunday: 1 lived as planned, .5 partly, 0 missed (the example week) */
  var M=[[1,0,1,1,1,1,0],[1,1,.5,0,0,1,1],[0,1,0,1,.5,1,1],[1,1,1,.5,1,0,1],[1,1,1,.5,1,0,1],[1,0,1,1,1,0,0],[1,1,1,0,1,1,.5],[1,1,1,1,1,1,1]],
      ROW=['Asleep','Asleep','Wake without an alarm','The one thing that matters','Lunch outside','Review with the team','Train','Read, write tomorrow'],DAY=['M','T','W','T','F','S','S'];
  var ZERO=792,TOP=ZERO-330,GY=874,CH=52,AX=640,FH=500;                          /* score 0 and 100, grid top, block height, plumb line, figure height */
  function clamp(x){return Math.min(1,Math.max(0,x))}
  function soft(x){x=clamp(x);return x*x*(3-2*x)}
  function level(s){return ZERO-(ZERO-TOP)*s}

  function paint(g,k,d,p,fig){                                                    /* k: size on screen, d: screen pixels per css pixel */
    var small=k<.45,px=Math.max(26,13/k),GX=small?150:330,CW=(W-GX-6)/7,ax=small?AX-60:AX,i,r,c;
    g.setTransform(k*d,0,0,k*d,0,0);g.clearRect(0,0,W,H);g.lineCap='butt';g.textBaseline='middle';
    var hair=Math.max(1.6,1/k);
    function line(x0,y0,x1,y1,col,w){g.strokeStyle=col;g.lineWidth=w||hair;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()}
    function text(s,x,y,size,col,al,font){g.font=(font||'400 '+size+"px Jost,sans-serif");g.fillStyle=col;g.textAlign=al||'left';g.fillText(s,x,y)}
    /* the week, filled in the order it was lived */
    var sum=0,t=clamp(p/.94)*59.2;
    for(c=0;c<7;c++)for(r=0;r<8;r++){
      var e=soft((t-(c*8+r))/3.2*1),v=M[r][c],x=GX+c*CW,y=GY+r*CH;if(e<=0||!v)continue;sum+=v*e;
      g.fillStyle=INK;g.beginPath();
      if(v==1)g.rect(x,y+CH*(1-e),CW,CH*e);else{g.moveTo(x,y+CH);g.lineTo(x+CW,y+CH);g.lineTo(x+CW,y+CH*(1-e))}
      g.fill();
    }
    for(r=0;r<=8;r++)line(0,GY+r*CH,W-6,GY+r*CH,RED);
    for(c=0;c<=7;c++)line(GX+c*CW,GY,GX+c*CW,GY+8*CH,RED);
    for(r=0;r<8;r++)text(small?('0'+r*3).slice(-2)+'–'+('0'+(r*3+3)).slice(-2):ROW[r],0,GY+(r+.5)*CH+1,small?px*.92:px,INK);
    for(c=0;c<7;c++)text(DAY[c],GX+(c+.5)*CW,GY-px*.72,px,INK,'center');
    /* the scale */
    var s=Math.min(41.5,sum)/56,L=small?70:64;
    for(i=0;i<=4;i++){var y=level(i/4);line(L+20,y,W-6,y,RED);text(String(i*25),L,y+1,px,INK,'right')}
    line(ax,TOP-440,ax,ZERO,RED);
    /* shadow on the ground, thinner the higher the figure floats */
    for(i=-15;i<=15;i++){var q=Math.sqrt(1-i*i/240)*13;line(ax+i*6.4+3,ZERO+6-q*.5,ax+i*6.4-3,ZERO+6+q,INK,2.4-1.1*s)}
    /* the figure: feet at the score */
    if(fig){var f=FH/837,lean=(1-soft(p/.9))*-.05;g.save();g.translate(ax,level(s));g.rotate(lean);g.drawImage(fig.el,-484*f*.445-48*f,-FH-48*f,580*f,933*f);g.restore()}
    /* the number */
    text(Math.round(s*100)+'%',0,small?92:84,0,INK,'left',"500 "+(small?190:168)+"px Cormorant,Georgia,serif");
    text('of the ideal day',4,small?250:222,px,INK);text('example week',4,(small?250:222)+px*1.4,px,INK);
  }

  var box=null,fig=null,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function init(){
    var c=document.querySelector('canvas.day');if(!c||c.closest('x-dc'))return setTimeout(init,80);if(c===box)return;box=c;
    var g=c.getContext('2d'),x,run=false,last=0;
    function where(){if(still)return 1;var r=c.getBoundingClientRect();return clamp(((innerHeight-r.top)/(innerHeight+r.height)-.09)/.27)}
    function draw(){var w=c.clientWidth||c.width;paint(g,w/W,c.width/w,x,fig);c.dataset.p=x.toFixed(3)}
    function size(){var d=Math.min(2,devicePixelRatio||1),w=Math.round(Math.min(1400,c.clientWidth*d));if(w&&c.width!==w){c.width=w;c.height=Math.round(w*H/W)}draw()}
    var clock=0;
    function near(){var r=c.getBoundingClientRect();return r.bottom>-60&&r.top<innerHeight+60}
    /* runs only while the drawing is on screen */
    function frame(now){var dt=Math.min(.05,Math.max(0,now-last)/1000),to=where();last=now;x+=(to-x)*(1-Math.exp(-dt*4.5));if(Math.abs(to-x)<.0006)x=to;
      if(fig&&fig.live){clock+=dt;fig.draw(clock)}draw();
      if(c.isConnected&&near()&&(x!==to||(fig&&fig.live&&!still)))requestAnimationFrame(frame);else run=false}
    function go(){if(!c.isConnected){removeEventListener('scroll',go);box=null;return init()}if(run||still||!near())return;run=true;last=performance.now();requestAnimationFrame(frame)}
    x=where();size();
    windFigure('/art/ideal-figure.webp','/art/ideal-mask.webp',1).then(function(f){fig=f;draw();go()});
    if(document.fonts)Promise.all([document.fonts.load('400 26px Jost'),document.fonts.load('500 160px Cormorant')]).then(draw,draw);
    addEventListener('scroll',go,{passive:true});addEventListener('resize',function(){size();go()});
  }
  init();
})();
