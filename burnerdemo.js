(function(){var box=document.querySelector('.bapp');if(!box)return;var fr=box.querySelector('iframe'),ph=box.querySelector('.bphone'),msg=box.querySelector('.bmsg');
function fit(){var h=Math.min(760,window.innerHeight-200,box.clientWidth*874/402);h=Math.max(h,420);var k=Math.min(h/874,(box.clientWidth-8)/(402*1.1));ph.style.width=402*k+'px';ph.style.height=874*k+'px';fr.style.transform='scale('+k+')'}
addEventListener('resize',fit);fit();
var tg=box.querySelector('.bdd-t'),mn=box.querySelector('.bdd-m');
function open(v){mn.hidden=!v;tg.setAttribute('aria-expanded',v)}
tg.addEventListener('click',function(e){e.stopPropagation();open(mn.hidden)});
document.addEventListener('click',function(){open(false)});
addEventListener('keydown',function(e){if(e.key==='Escape')open(false)});
box.querySelectorAll('[data-bd]').forEach(function(b){b.addEventListener('click',function(){var k=b.dataset.bd;
 if(k==='new'){fr.src='/burner-app/welcome?start=new';msg.textContent='Starting from sign-up.';return}
 if(k==='home'){fr.src='/burner-app/?start=home';msg.textContent='Signed in with a sample card.';return}
 var d=fr.contentWindow.burnerDemo,ok=d&&d[k]();
 msg.textContent=ok?{agentPays:'Instinct is asking to pay ₹640 at Swiggy.',approve:'Approved. A one-time card paid ₹640.',blocked:'Blocked: ₹2,500 is over the ₹2,000 food limit.'}[k]:{agentPays:'Jump to home first.',approve:'Nothing to approve yet. Press Agent asks to pay.',blocked:'Jump to home first.'}[k];
 if(ok&&k!=='agentPays')setTimeout(function(){fr.src='/burner-app/'},150);
})})})();