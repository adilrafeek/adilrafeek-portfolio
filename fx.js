/* home page effects: dot headline (after beUI Particle Morph) and tilting cards (after beUI Tilt Card) */
(function(){
var calm=matchMedia('(prefers-reduced-motion: reduce)').matches, hover=matchMedia('(hover: hover) and (pointer: fine)').matches;

/* tilt cards: 12 degrees edge to edge, on a spring, with a glare that follows the pointer */
if(hover&&!calm) document.querySelectorAll('.card').forEach(function(c){
  var g=document.createElement('i'); g.className='glare'; g.setAttribute('aria-hidden','true'); c.appendChild(g); c.classList.add('tilt');
  var x=0,y=0,l=0,tx=0,ty=0,tl=0,vx=0,vy=0,vl=0,raf=0;
  function step(){
    vx+=(tx-x)*.12;vx*=.74;x+=vx; vy+=(ty-y)*.12;vy*=.74;y+=vy; vl+=(tl-l)*.12;vl*=.7;l+=vl;
    c.style.transform='perspective(900px) rotateX('+x.toFixed(3)+'deg) rotateY('+y.toFixed(3)+'deg) translateY('+(-4*l).toFixed(2)+'px)';
    if(Math.abs(tx-x)+Math.abs(ty-y)+Math.abs(tl-l)+Math.abs(vx)+Math.abs(vy)>.004) raf=requestAnimationFrame(step);
    else{raf=0;if(!tl)c.style.transform=''}
  }
  function go(){if(!raf)raf=requestAnimationFrame(step)}
  c.addEventListener('pointermove',function(e){
    var r=c.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
    tx=(.5-py)*12; ty=(px-.5)*12; tl=1; g.style.setProperty('--gx',px*100+'%'); g.style.setProperty('--gy',py*100+'%'); go();
  });
  c.addEventListener('pointerleave',function(){tx=ty=tl=0;go()});
});

/* dot headline */
function dotify(h){
var hero=h.matches('.hero h1');
var cv=document.createElement('canvas'); cv.className='dots'; cv.setAttribute('aria-hidden','true');
var ctx=cv.getContext('2d'), PAD=60, dots=[], W=0,H=0,raf=0,start=0,mx=-999,my=-999,first=true;
function build(){
  h.classList.remove('dotted');
  var hr=h.getBoundingClientRect(), dpr=Math.min(devicePixelRatio||1,2);
  W=Math.ceil(hr.width)+PAD*2; H=Math.ceil(hr.height)+PAD*2;
  var off=document.createElement('canvas'); off.width=W; off.height=H; var o=off.getContext('2d',{willReadFrequently:true});
  var walk=document.createTreeWalker(h,NodeFilter.SHOW_TEXT), n, size=16;
  while((n=walk.nextNode())){
    if(n.parentNode===cv||!n.textContent.trim())continue;
    if(hero&&n.parentNode.closest('b')!==h.querySelector('b'))continue;
    var s=getComputedStyle(n.parentNode), rg=document.createRange(), re=/\S+/g, m;
    size=parseFloat(s.fontSize); o.font=s.fontWeight+' '+s.fontSize+' '+s.fontFamily; o.fillStyle=s.color; o.textBaseline='middle';
    if('letterSpacing' in o)o.letterSpacing=s.letterSpacing==='normal'?'0px':s.letterSpacing;
    while((m=re.exec(n.textContent))){   /* word by word, so a title that wraps stays in place */
      rg.setStart(n,m.index); rg.setEnd(n,m.index+m[0].length); var r=rg.getBoundingClientRect();
      o.fillText(m[0],r.left-hr.left+PAD,r.top-hr.top+r.height/2+PAD);
    }
  }
  var gap=size>90?4:size>52?3:2, data=o.getImageData(0,0,W,H).data, t=[];
  for(var y=1;y<H;y+=gap)for(var x=1;x<W;x+=gap){var i=(y*W+x)*4; if(data[i+3]>90)t.push([x,y,'rgb('+data[i]+','+data[i+1]+','+data[i+2]+')'])}
  if(!t.length)return;
  cv.width=W*dpr; cv.height=H*dpr; cv.style.width=W+'px'; cv.style.height=H+'px'; ctx.setTransform(dpr,0,0,dpr,0,0);
  dots=t.map(function(p){
    var sx=first?Math.random()*W:p[0], sy=first?H/2+(Math.random()-.5)*H*.9:p[1], bend=(Math.random()-.5)*140;
    return {sx:sx,sy:sy,x:sx,y:sy,tx:p[0],ty:p[1],c:p[2],cx:(sx+p[0])/2+bend*.4,cy:(sy+p[1])/2+bend,d:p[0]/W*.45+Math.random()*.1,vx:0,vy:0,r:gap<3?gap*1.02:gap*.86};
  }).sort(function(a,b){return a.c<b.c?-1:1});
  if(!cv.parentNode)h.appendChild(cv); h.classList.add('dotted'); start=performance.now()-(first?0:5000); first=false; wake();
}
function frame(now){
  var T=(now-start)/1000, moving=false, last=null;
  ctx.clearRect(0,0,W,H); ctx.beginPath();
  for(var i=0;i<dots.length;i++){
    var p=dots[i], k=Math.min(Math.max((T-p.d)/.9,0),1);
    if(k<1){ var e=1-Math.pow(1-k,3), u=1-e; p.x=u*u*p.sx+2*u*e*p.cx+e*e*p.tx; p.y=u*u*p.sy+2*u*e*p.cy+e*e*p.ty; moving=true; }
    else{
      var dx=p.x-mx, dy=p.y-my, q=dx*dx+dy*dy;
      if(q<2304&&q>.01){var d=Math.sqrt(q), f=(48-d)/48*3.2; p.vx+=dx/d*f; p.vy+=dy/d*f}
      p.vx+=(p.tx-p.x)*.07; p.vy+=(p.ty-p.y)*.07; p.vx*=.82; p.vy*=.82; p.x+=p.vx; p.y+=p.vy;
      if(Math.abs(p.vx)+Math.abs(p.vy)+Math.abs(p.tx-p.x)+Math.abs(p.ty-p.y)>.08)moving=true; else{p.x=p.tx;p.y=p.ty}
    }
    if(p.c!==last){if(last!==null){ctx.fill();ctx.beginPath()} ctx.fillStyle=last=p.c}
    ctx.moveTo(p.x+p.r/2,p.y); ctx.arc(p.x,p.y,p.r/2,0,6.2832);
  }
  ctx.fill(); raf=moving?requestAnimationFrame(frame):0;
}
function wake(){if(!raf)raf=requestAnimationFrame(frame)}
h.addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;wake()});
h.addEventListener('pointerleave',function(){mx=my=-999;wake()});
h.addEventListener('pointerdown',function(e){var r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  dots.forEach(function(p){var dx=p.x-x,dy=p.y-y,d=Math.hypot(dx,dy)||1;if(d<130){var f=(130-d)/130*16;p.vx+=dx/d*f;p.vy+=dy/d*f}});wake()});
var wt, lw=innerWidth; addEventListener('resize',function(){if(innerWidth===lw)return;lw=innerWidth;clearTimeout(wt);wt=setTimeout(build,200)});
function ready(){(document.fonts?document.fonts.ready:Promise.resolve()).then(function(){setTimeout(build,0)})}
if(h.tagName==='H2'&&'IntersectionObserver' in window){var io=new IntersectionObserver(function(en){if(en[0].isIntersecting){io.disconnect();ready()}},{rootMargin:'0px 0px -15% 0px'});io.observe(h)}else ready();
if(hero)addEventListener('hero-fit',function(){if(dots.length)build()});
}
if(!calm)[document.querySelector('.hero h1')||document.querySelector('.cx-title')].concat([].slice.call(document.querySelectorAll('#work h2, #experience h2'))).forEach(function(h){if(h)dotify(h)});

})();
/* colour sweep on the last word (after beUI Dia Text) */
(function(){
var line=document.querySelectorAll('.hero h1 b')[1]; if(!line)return;
var h=line.parentNode, words=['ship','prototype','build'], i=0;
h.setAttribute('aria-label','Hi, I’m Adil. I design and ship.');
line.innerHTML='I design and <em class="dia">ship</em><span>.</span>';
var w=line.querySelector('em');
function fit(){   /* keep the longest word on the line */
  h.style.fontSize=''; var now=w.textContent; w.textContent='prototype';
  var rg=document.createRange(); rg.selectNodeContents(line); var need=rg.getBoundingClientRect().width, sec=h.closest('.hero'), st=getComputedStyle(sec), have=Math.min(sec.clientWidth-parseFloat(st.paddingLeft)-parseFloat(st.paddingRight),innerWidth-32);
  if(need>have) h.style.fontSize=(parseFloat(getComputedStyle(h).fontSize)*have/need*.98)+'px';
  w.textContent=now;
}
(document.fonts?document.fonts.ready:Promise.resolve()).then(function(){
  fit(); dispatchEvent(new Event('hero-fit'));
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  function sweep(){ w.textContent=words[i]; w.classList.remove('run'); void w.offsetWidth; w.classList.add('run'); }
  sweep(); setInterval(function(){ if(document.hidden)return; i=(i+1)%words.length; sweep() },2600);
});
var lw=innerWidth; addEventListener('resize',function(){if(innerWidth!==lw){lw=innerWidth;fit()}});
})();
/* experience: a looping, draggable timeline (after beUI Timeline: centred card, dimmed neighbours, ticks, drifting years, cables) */
(function(){
var sec=document.querySelector('.xp'), ol=sec&&sec.querySelector('ol'); if(!ol)return;
var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
var src=[].slice.call(ol.children).reverse(), N=src.length;   /* oldest first */
var stage=document.createElement('div'); stage.className='tl'; stage.tabIndex=0;
stage.setAttribute('role','group'); stage.setAttribute('aria-label','Experience timeline. Drag, swipe or use the arrow keys.');
var NS='http://www.w3.org/2000/svg', svg=document.createElementNS(NS,'svg'); svg.setAttribute('class','cables'); svg.setAttribute('aria-hidden','true');
ol.parentNode.insertBefore(stage,ol); stage.appendChild(svg);
function deco(cls,text){var e=document.createElement('i'); e.className=cls; e.setAttribute('aria-hidden','true'); if(text)e.textContent=text; stage.appendChild(e); return e}
var items=[],years=[],ticks=[],paths=[],M=0,w=0,gap=0,step=0,wide=false,W=0,H=0,cardH=0;
var pos=N-1, vel=0, target=N-1, raf=0, last=0, drag=null, moved=false, seen=false;
function mod(n){return ((n%M)+M)%M}
function build(){
  W=stage.clientWidth; wide=innerWidth>700;
  gap=Math.min(64,Math.max(30,W*.05));
  w=Math.round(wide?Math.min(340,(W-2*gap-40)/2.7):Math.min(340,Math.max(230,W*.62))); step=w*.92+gap;
  /* laptop: exactly the three roles, wrapping while invisible; phone: enough copies to run off both edges */
  var need=wide?N:N*Math.max(2,Math.ceil((W+2*w)/step/N)+1);
  if(need===M){layout();return}
  M=need;
  items.forEach(function(e){if(src.indexOf(e)<0)e.remove()}); years.concat(ticks).forEach(function(e){e.remove()}); paths.forEach(function(e){e.remove()});
  items=[];years=[];ticks=[];paths=[];
  for(var i=0;i<M;i++){
    var li=i<N?src[i]:src[i%N].cloneNode(true); if(i>=N)li.setAttribute('aria-hidden','true');
    ol.appendChild(li); items.push(li);
    var y=(src[i%N].querySelector('.when').textContent.match(/\d{4}/)||[''])[0];
    years.push(deco('yr','’'+y.slice(2))); var tk=deco('ticks'); tk.innerHTML='<b></b><b></b><b></b><b></b><b></b>'; ticks.push(tk);
    var a=document.createElementNS(NS,'path'); svg.appendChild(a); paths.push(a);
  }
  stage.appendChild(ol); layout();
}
function layout(){
  H=stage.clientHeight; cardH=items[0].offsetHeight; items.forEach(function(li){li.style.width=w+'px'}); cardH=Math.max.apply(null,items.map(function(li){return li.offsetHeight}));
  stage.style.setProperty('--w',w+'px'); svg.setAttribute('viewBox','0 0 '+W+' '+H); paint();
}
function paint(){
  var cx=W/2, half=M/2, mid=H*.59;
  for(var i=0;i<M;i++){
    var d=mod(i-pos+half)-half, ad=Math.abs(d), a=Math.min(ad,1), e=a*a*(3-2*a), s=1-.16*e, px=cx+d*step, li=items[i];
    var vis=wide?Math.max(0,Math.min(1,1-(ad-1)/.45)):1;   /* a fourth card never shows on a laptop */
    li.style.transform='translate3d('+(px-w/2).toFixed(2)+'px,-50%,0) scale('+s.toFixed(4)+')';
    li.style.opacity=vis.toFixed(3); li.style.visibility=vis>0?'':'hidden'; li.style.setProperty('--dim',(1-.5*e).toFixed(3));
    li.classList.toggle('on',ad<.5);
    years[i].style.transform='translate3d('+(cx+d*step*.55).toFixed(2)+'px,0,0) translateX(-50%)';
    years[i].style.opacity=Math.max(0,1-ad*2).toFixed(3);   /* one year at a time */
    var td=d+.5, at=Math.abs(td);
    ticks[i].style.width=(gap*.7).toFixed(1)+'px';
    ticks[i].style.transform='translate3d('+(cx+td*step).toFixed(2)+'px,-50%,0) translateX(-50%)';
    ticks[i].style.opacity=wide?Math.max(0,Math.min(1,1-(at-.5)/.5)).toFixed(3):(td>half-.6?0:1);
    /* one straight line from the top centre and one from the bottom centre to each card, hidden behind it */
    var x=px.toFixed(1);
    paths[i].setAttribute('d','M'+cx+' 0L'+x+' '+mid+'M'+cx+' '+H+'L'+x+' '+mid);
    paths[i].style.opacity=(Math.max(0,Math.min(1,(1.6-ad)/.6))*vis).toFixed(3);
  }
}
function tick(now){   /* critically damped spring, in small fixed steps so it is even on any refresh rate */
  var dt=Math.min((now-last)/1000,.05); last=now;
  var side=target-pos;
  for(var k=Math.ceil(dt/.004),h=dt/k;k>0;k--){vel+=((target-pos)*170-vel*26.1)*h; pos+=vel*h; if((target-pos)*side<=0){pos=target;vel=0;break}}   /* stops dead on the card, never past it */
  if(Math.abs(target-pos)<.0004&&Math.abs(vel)<.004){pos=target;vel=0;raf=0;paint();return}
  paint(); raf=requestAnimationFrame(tick);
}
function go(t){target=t; if(calm){pos=t;vel=0;paint();return} if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}}
function stop(){if(raf){cancelAnimationFrame(raf);raf=0}}
/* a soft click and a short buzz each time the timeline moves to another card */
var ac=null;
function wake(){var A=window.AudioContext||window.webkitAudioContext; if(!A)return; try{if(!ac)ac=new A(); if(ac.state==='suspended')ac.resume()}catch(e){}}
function click(){
  if(navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive))navigator.vibrate(12);
  if(!ac||ac.state!=='running')return;   /* browsers allow sound only after a tap, click or key press */
  var t0=ac.currentTime, o=ac.createOscillator(), g=ac.createGain();
  o.type='triangle'; o.frequency.setValueAtTime(1500,t0); o.frequency.exponentialRampToValueAtTime(520,t0+.035);
  g.gain.setValueAtTime(.0001,t0); g.gain.exponentialRampToValueAtTime(.09,t0+.004); g.gain.exponentialRampToValueAtTime(.0001,t0+.05);
  o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0+.06);
}
['pointerup','touchend','keydown','click'].forEach(function(n){addEventListener(n,wake,{capture:true,passive:true})});
function snap(t){if(t!==Math.round(target))click(); go(t)}
stage.addEventListener('pointerdown',function(e){if(e.button)return; wake(); drag={id:e.pointerId,x:e.clientX,y:e.clientY,p:pos,base:Math.round(target),on:false,h:[[e.timeStamp,e.clientX]]}; moved=false});
stage.addEventListener('pointermove',function(e){
  if(!drag||e.pointerId!==drag.id)return; var dx=e.clientX-drag.x, dy=e.clientY-drag.y;
  if(!drag.on){ if(Math.abs(dx)<6||Math.abs(dx)<Math.abs(dy))return; drag.on=true; moved=true; stop(); drag.p=pos; drag.x=e.clientX; dx=0; stage.setPointerCapture(e.pointerId); stage.classList.add('drag') }
  pos=Math.max(drag.base-1,Math.min(drag.base+1,drag.p-dx/step));   /* one card per swipe */ drag.h.push([e.timeStamp,e.clientX]); while(drag.h.length>2&&e.timeStamp-drag.h[0][0]>90)drag.h.shift(); paint();
});
function release(e){
  if(!drag||e.pointerId!==drag.id)return; var d=drag; drag=null; stage.classList.remove('drag');
  if(!d.on){go(Math.round(target));return}
  var a=d.h[0], b=d.h[d.h.length-1], v=b[0]>a[0]&&e.timeStamp-b[0]<80?-(b[1]-a[1])/step/((b[0]-a[0])/1000):0;
  var off=pos-d.base, dir=Math.abs(v)>.4?(v>0?1:-1):(Math.abs(off)>.08?(off>0?1:-1):0);
  var to=d.base+dir; vel=(to-pos)*v>0?v:0; wake(); snap(to);
}
stage.addEventListener('pointerup',release); stage.addEventListener('pointercancel',release);
ol.addEventListener('click',function(e){var li=e.target.closest('li'); if(!li||moved)return; var i=items.indexOf(li), half=M/2; snap(Math.round(pos+mod(i-pos+half)-half))});
var wt, locked=false;
stage.addEventListener('wheel',function(e){
  var dx=e.deltaX||(e.shiftKey?e.deltaY:0); if(!dx||(!e.shiftKey&&Math.abs(dx)<=Math.abs(e.deltaY)))return; e.preventDefault();
  clearTimeout(wt); wt=setTimeout(function(){locked=false},180);   /* one scroll, however long its momentum, is one card */
  if(locked||Math.abs(dx)<3)return; locked=true; snap(Math.round(target)+(dx>0?1:-1));
},{passive:false});
stage.addEventListener('keydown',function(e){
  var t=Math.round(target), k={ArrowLeft:t-1,ArrowRight:t+1,Home:t-mod(t)%N,End:t-mod(t)%N+N-1}[e.key];
  if(k===undefined)return; e.preventDefault(); wake(); snap(k);
});
var lw=innerWidth; addEventListener('resize',function(){if(innerWidth===lw)return; lw=innerWidth; build()});
(document.fonts?document.fonts.ready:Promise.resolve()).then(function(){
  build();
  if(calm||!('IntersectionObserver' in window))return;
  pos=N-2; paint();   /* glides to the current role the first time it is seen */
  var io=new IntersectionObserver(function(en){if(en[0].isIntersecting){io.disconnect();if(!drag)go(N-1)}},{threshold:.5}); io.observe(stage);
});
})();
