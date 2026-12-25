/* Stand-in for the Burner API: everything is sample data kept in this tab. */
(function(){
var API='https://mock.burner.local', KEY='burner_demo_v3', TOKEN='burner_jwt_token';
var ago=function(m){return new Date(Date.now()-m*60000).toISOString()};
var sample=function(){return [txn('t1','Zomato','5814',38500,'ALLOWED',40,null,'Instinct'),txn('t2','Swiggy','5814',250000,'BLOCKED',180,'Over your ₹2,000 food limit','Instinct'),txn('t3','Amazon','5999',129900,'ALLOWED',1500,null,'Muse'),txn('t5','Uber','4121',21400,'ALLOWED',2900,null,'Hark'),txn('t4','Booking.com','7011',124000,'ALLOWED',4300,null,'Instinct'),txn('t6','BigBasket','5411',86500,'ALLOWED',5800,null,'Muse'),txn('t7','BookMyShow','7832',60000,'ALLOWED',8700,null,'Hark'),txn('t8','Netflix','4899',64900,'ALLOWED',11500)]};
var fresh=function(){return {kyc:'PENDING',name:null,email:null,card:null,rules:[],txns:sample(),agents:[],pending:[],load:200000,seq:0}};
var FOOD={id:'r1',title:'Food orders up to ₹2,000',summary:'Block any food order above ₹2,000.',type:'LIMIT',config:{type:'LIMIT',category:'Food',maxPaise:200000},chips:['Food','₹2,000 per payment'],active:true,hits:1};
var txn=function(id,m,mcc,amt,st,min,reason,agent){return {id:id,merchant:m,mcc:mcc,amount:amt,status:st,reason:reason||null,declineCode:st==='BLOCKED'?'RULE':null,ruleId:st==='BLOCKED'?'r1':null,agent:agent||null,createdAt:ago(min),repeatCount:1,attempts:[{id:id,amount:amt,createdAt:ago(min)}]}};
var S; try{S=JSON.parse(sessionStorage.getItem(KEY))}catch(e){}
var start=new URLSearchParams(location.search).get('start');
function ready(){S=fresh();S.kyc='FULL';S.name='Arjun Ramesh';S.email='arjun@example.com';S.card={id:'k1',last4:'0915',expiry:'01/30',status:'ACTIVE',balance:425000};S.agents=['Instinct'];S.rules=[FOOD];
}
if(start){ if(start==='home'){ready();localStorage.setItem(TOKEN,'demo')}else{S=fresh();localStorage.removeItem(TOKEN)} }
if(!S){S=fresh();localStorage.removeItem(TOKEN)}
var save=function(){try{sessionStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};save();
var user=function(){return {id:'u1',phone:'+919000000000',name:S.name,email:S.email,kycStatus:S.kyc,hasMpin:false,faceIdEnabled:false,autoLockEnabled:false,card:S.card,settings:{allowedFyi:true,bigPaymentThreshold:500000,dailyDigest:true,quietHours:false},devices:[{id:'d1',name:'iPhone',location:'Bengaluru · this phone',isCurrent:true}],cardViews:[]}};
var summary=function(){var b=S.txns.filter(function(t){return t.status==='BLOCKED'});return {stoppedCount:b.length,savedPaise:b.reduce(function(a,t){return a+t.amount},0)}};
var AG=[['Instinct','Books and orders for you over iMessage'],['Muse','Shops for you'],['Hark','Handles your errands']];
function api(method,path,body){
 var p=path.split('?')[0],m;
 if(p==='/auth/otp/send')return {ok:true,phone:body.phone,devOtp:'000000',expiresInSeconds:30};
 if(p==='/auth/otp/verify')return {token:'demo',user:Object.assign(user(),{hasCard:!!S.card})};
 if(p==='/me'){if(method==='PATCH'){['name','email'].forEach(function(k){if(k in body)S[k]=body[k]})}return user()}
 if(p==='/kyc/pan'){S.kyc='PAN_OK';return {ok:true,kycStatus:S.kyc,maskedPan:'ABCXX••••X'}}
 if(p==='/kyc/aadhaar/otp')return {ok:true,txnRef:'t',maskedAadhaar:'XXXX XXXX 0000',devOtp:'000000'};
 if(p==='/kyc/aadhaar/verify'){S.kyc='AADHAAR_OK';return {ok:true,kycStatus:S.kyc}}
 if(p==='/kyc/vkyc'){S.kyc='FULL';return {ok:true,kycStatus:'FULL'}}
 if(p==='/card/issue'){if(!S.card){S.card={id:'k1',last4:'0915',expiry:'01/30',status:'ACTIVE',balance:425000};S.name=S.name||'Arjun Ramesh'}return Object.assign({holderName:S.name},S.card)}
 var controls={online:true,international:false,contactless:true,onlineLimitPaise:1000000};
 if(p==='/card')return Object.assign({},S.card,{holderName:S.name,monthlyLoadedPaise:0,monthlyLimitPaise:20000000,outstandingLimitPaise:20000000,tierLabel:'Full KYC',controls:controls});
 if(p==='/card/controls')return Object.assign({maxOnlineLimitPaise:20000000},controls,body);
 if(p==='/card/freeze'){S.card.status='FROZEN';return {ok:true,status:'FROZEN',card:S.card}}
 if(p==='/card/unfreeze'){S.card.status='ACTIVE';return {ok:true,status:'ACTIVE',card:S.card}}
 if(p==='/card/close'){var r=S.card.balance;S.card.balance=0;S.card.status='CLOSED';return {refundedPaise:r}}
 if(p==='/card/reveal')return {pan:'6521980433170915',number:'6521980433170915',cvv:'000',expiry:'01/30',holderName:S.name};
 if(p==='/bank/methods')return {vpa:'arjun@orbit',account:'Vision Bank ••4821'};
 if(p==='/bank/payments'||p==='/bank/upi/collect'){S.load=body.amountPaise||body.amount||200000;return {id:'bp'+(++S.seq),path:'/pay/demo'}}
 if(p.indexOf('/bank/payments/')===0){if(S.paid!==p){S.paid=p;S.card.balance+=S.load}return {status:'SUCCESS'}}
 if(p==='/rules'){if(method==='POST'){var list=(body.rules||[body]).map(function(r){return Object.assign({chips:FOOD.chips,hits:0,active:true},r,{id:'r'+(++S.seq+1),type:(r.config||{}).type||r.type})});S.rules=S.rules.concat(list);return {rule:list[0],rules:list}}return {rules:S.rules,summary:summary()}}
 if(p==='/rules/parse'){var q=String(body.prompt||''),amt=(q.replace(/,/g,'').match(/\d{3,}/)||['2000'])[0];var bet=/bet|gambl|lotter/i.test(q);
  var rule=bet?{title:'No betting apps',summary:'Block betting and lottery merchants.',type:'CATEGORY',config:{type:'CATEGORY',category:'Betting',action:'block'},chips:['Betting','Lotteries']}:{title:'Food orders up to ₹'+(+amt).toLocaleString('en-IN'),summary:'Block any food order above ₹'+(+amt).toLocaleString('en-IN')+'.',type:'LIMIT',config:{type:'LIMIT',category:'Food',maxPaise:amt*100},chips:['Food','₹'+(+amt).toLocaleString('en-IN')+' per payment']};
  return {kind:'proposal',action:'create',reply:'Here’s the rule. Check it before it’s saved.',suggestions:[],source:'rules',rules:[rule],replay:{blockedCount:1,blockedTotalPaise:250000,examples:[]}}}
 if((m=p.match(/^\/rules\/([^/]+)$/))){var i=S.rules.findIndex(function(r){return r.id===m[1]});if(method==='DELETE'){S.rules.splice(i,1);return {ok:true}}S.rules[i]=Object.assign({},S.rules[i],body);return {rule:S.rules[i]}}
 if(p==='/txns')return {txns:S.txns};
 if(p.indexOf('/txns/')===0){var t=S.txns.filter(function(x){return x.id===p.slice(6)})[0]||S.txns[0];return Object.assign({},t,{txn:t,rule:t.ruleId?S.rules[0]||null:null,merchantBlocked:false})}
 if(p==='/agents')return {agents:AG.map(function(a){var on=S.agents.indexOf(a[0])>-1;return {name:a[0],desc:a[1],connected:on,connectedAt:on?ago(5):null}})};
 if((m=p.match(/^\/agents\/(\w+)\/connect$/))){if(S.agents.indexOf(m[1])<0)S.agents.push(m[1]);return {ok:true,name:m[1]}}
 if((m=p.match(/^\/agents\/(\w+)\/disconnect$/))){S.agents=S.agents.filter(function(a){return a!==m[1]});return {ok:true}}
 if(p==='/agents/inbox')return {connectRequests:[],approvals:S.pending,stamp:(S.card?S.card.balance+S.card.status:'')+'|'+S.txns.length+'|'+S.pending.length};
 if((m=p.match(/^\/agents\/cards\/([^/]+)\/decline$/))){S.pending=[];return {ok:true}}
 if(p.indexOf('/agents/cards/')===0)return {card:S.pending[0]||{status:'USED'},cards:S.pending,status:'PAID'};
 if(p==='/notifications')return {notifications:S.txns.slice(0,4).map(function(t){return {id:'n'+t.id,title:(t.status==='BLOCKED'?'Blocked ':'Paid ')+'₹'+(t.amount/100).toLocaleString('en-IN')+' at '+t.merchant,body:t.reason||'By '+(t.agent||'you'),kind:t.status==='BLOCKED'?'alert':'info',txnId:t.id,createdAt:t.createdAt,read:false}})};
 if(p==='/settings/notifications')return Object.assign(user().settings,body);
 if(p==='/demo/sms')return {messages:[]};
 if(p==='/simulate/reset'){ready();return {ok:true}}
 return {ok:true};
}
var real=window.fetch.bind(window);
window.fetch=function(input,init){
 var url=typeof input==='string'?input:input.url; if(url.indexOf(API)!==0)return real(input,init);
 var body={};try{body=JSON.parse((init&&init.body)||'{}')}catch(e){}
 var out=api(((init&&init.method)||'GET').toUpperCase(),url.slice(API.length),body);save();
 return new Promise(function(res){setTimeout(function(){res(new Response(JSON.stringify(out),{status:200,headers:{'Content-Type':'application/json'}}))},220)});
};
window.open=function(){return {closed:false,close:function(){},focus:function(){},location:{}}};
window.burnerDemo={
 agentPays:function(){if(!S.card)return false;S.pending=[{id:'c'+(++S.seq),agent:'Instinct',merchant:'Swiggy',mcc:'5814',amount:64000,expiry:'01/27',last4:'7301',status:'PENDING',createdAt:Date.now(),expiresAt:Date.now()+600000}];save();return true},
 approve:function(){var c=S.pending[0];if(!c)return false;S.pending=[];S.card.balance-=c.amount;S.txns.unshift(txn('t'+(++S.seq+10),c.merchant,c.mcc,c.amount,'ALLOWED',0,null,c.agent));save();return true},
 blocked:function(){if(!S.card)return false;S.txns.unshift(txn('t'+(++S.seq+10),'Swiggy','5814',250000,'BLOCKED',0,'Over your ₹2,000 food limit','Instinct'));save();return true}
};
})();
