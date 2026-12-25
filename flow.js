/* tap-through player: fixed frame, no highlights, mac-style transitions */
document.querySelectorAll('[data-flow]').forEach(function(root){
  var screens=[].slice.call(root.querySelectorAll('.screen')), cur=0, hist=[], timer=null, play=null;
  var back=root.querySelector('[data-back]'), label=root.querySelector('.step'), pb=root.querySelector('[data-play]');
  function show(n,dir){
    if(n<0||n>=screens.length)return;
    var from=screens[cur], to=screens[n];
    screens.forEach(function(s){s.classList.remove('in','in-back','out','on')});
    if(n!==cur){from.classList.add('out');to.classList.add(dir<0?'in-back':'in')}
    to.classList.add('on'); to.scrollTop=0; cur=n;
    back.disabled=!hist.length; label.textContent=(n+1)+' / '+screens.length+'  ·  '+to.dataset.label;
    clearTimeout(timer); var a=to.dataset.auto; if(a!==undefined)timer=setTimeout(function(){go(+a,true)},1600);
    root.dispatchEvent(new CustomEvent('screen',{detail:n}));
  }
  function go(n,replace){if(!replace&&n!==cur)hist.push(cur);show(n,1)}
  function goBack(){if(hist.length)show(hist.pop(),-1)}
  function stop(){clearInterval(play);play=null;if(pb)pb.textContent='▶ Play'}
  root.addEventListener('click',function(e){
    var b=e.target.closest('button'); if(!b||!root.contains(b))return;
    if(b.hasAttribute('data-play')){if(play){stop();return}pb.textContent='❚❚ Pause';
      play=setInterval(function(){if(screens[cur].dataset.auto!==undefined)return;var t=screens[cur].dataset.next;go(t!==undefined?+t:(cur+1)%screens.length)},2000);return}
    if(e.isTrusted)stop();
    if(b.hasAttribute('data-back'))goBack();
    else if(b.hasAttribute('data-restart')){hist=[];show(0,-1)}
    else if(b.dataset.to!==undefined){if(b.dataset.to==='back')goBack();else go(+b.dataset.to)}
  });
  /* live controls drawn over IOB screens */
  root.querySelectorAll('[data-fd]').forEach(function(b){b.addEventListener('click',function(){
    if(b.dataset.fd==='all'){var on=[].some.call(root.querySelectorAll('[data-amt]'),function(x){return !x.classList.contains('on')});root.querySelectorAll('[data-amt]').forEach(function(x){x.classList.toggle('on',on)})}else b.classList.toggle('on');
    var t=0;root.querySelectorAll('[data-amt].on').forEach(function(x){t+=+x.dataset.amt});root.querySelector('[data-total]').textContent='₹'+t.toLocaleString('en-IN')})});
  root.querySelectorAll('[data-reveal]').forEach(function(b){b.addEventListener('click',function(){b.innerHTML=b.dataset.reveal;b.classList.add('shown')})});
  root.querySelectorAll('[data-pick]').forEach(function(b){b.addEventListener('click',function(){root.querySelectorAll('[data-pick="'+b.dataset.pick+'"]').forEach(function(x){x.classList.toggle('on',x===b)})})});
  root.querySelectorAll('input[data-limit]').forEach(function(r){r.addEventListener('input',function(){r.parentNode.querySelector('b').textContent='₹'+(+r.value).toLocaleString('en-IN')})});
  show(0,1);
});
