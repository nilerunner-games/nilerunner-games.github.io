"use strict";
/* بنك الحظ — online rooms via PeerJS free public broker. Host-authoritative, no accounts. */
(function(){
let peer=null,conns=[],hostConn=null,isHost=false,seat=-1,code='';
const id=c=>'fzbh-'+c;
function bc(o){conns.forEach(c=>{try{c.send(o)}catch(e){}})}
function state(){return JSON.parse(JSON.stringify(G))}
// ---- host ----
function hostGame(cap){
  code='';const ch='ABCDEFGHJKMNPQRSTUVWXYZ23456789';for(let i=0;i<4;i++)code+=ch[Math.floor(Math.random()*ch.length)];
  peer=new Peer(id(code));isHost=true;
  peer.on('open',()=>{$('mpTitle').textContent=(L=='en'?'Room code:':'كود الغرفة:');
    $('mpCode').textContent=code;MP_lobby=[{name:L=='en'?'You (host)':'أنت (المضيف)'}];renderLobby();show('popMp')});
  peer.on('error',e=>{toast((L=='en'?'Connection error: ':'خطأ في الاتصال: ')+e.type);
    if(e.type=='unavailable-id'){peer.destroy();setTimeout(()=>hostGame(cap),400)}});
  peer.on('connection',c=>{conns.push(c);
    c.on('data',m=>{
      if(m.t=='hello'){if(G){try{c.send({t:'full'})}catch(e){};return}
        MP_lobby.push({name:String(m.name||'لاعب').slice(0,16)});bc({t:'lobby',list:MP_lobby});renderLobby()}
      else if(m.t=='act'){const si=conns.indexOf(c)+1;
        if(si>=1&&G&&si==G.turn)hostAct(m.a)}
    });
    c.on('close',()=>{conns=conns.filter(x=>x!=c)})});
  $('mpStart').classList.remove('hidden');
  $('mpStart').onclick=()=>{if(MP_lobby.length<2){toast(L=='en'?'Need at least 2 players':'يلزم لاعبان على الأقل');return}
    ME=0;newGame(MP_lobby.map(p=>p.name),MP_lobby.map(()=>false),cap);
    hide('popMp');enterGame();
    bc({t:'start',G:state()})};
  // hook: broadcast state after every render
  const ra=window.renderAll;
  window.renderAll=function(){ra();if(isHost&&G)bc({t:'st',G:state()})};
}
function hostAct(a){
  switch(a.k){
    case 'roll':doRoll();break;
    case 'end':endTurn();break;
    case 'buy':buyAnswer(a.yes);break;
    case 'cardok':if(G.pending&&G.pending.kind=='card')applyCard(G.pending.card);break;
    case 'jail':jailChoice(a.how);break;
    case 'build':actBuild(a.i);break;
    case 'sellb':actSellB(a.i);break;
    case 'mort':actMort(a.i);break;
    case 'unmort':actUnmort(a.i);break;
    case 'loan':loanTake();break;
    case 'repay':loanPay();break;
    case 'offer':hostDeal(si,a.sq,a.price);break;
    case 'dealAns':dealAnswer(a.yes);break;
  }
}
// ---- host deal helpers (called from index.html engine) ----
window.MP_API={
 isHost:()=>isHost,
 bySeat:pi=>pi, // seat index == player index on host
 dealNotify:(pi,txt)=>{const c=conns[pi-1];if(c&&c.open)try{c.send({t:'dealRes',txt})}catch(e){}},
 dealCounter:(pi,sq,price)=>{const c=conns[pi-1];if(c&&c.open)try{c.send({t:'dealCounter',sq,price})}catch(e){}},
 dealAsk:(ow,by,sq,price)=>{const c=conns[ow-1];if(c&&c.open){try{c.send({t:'dealAsk',sq,price,by})}catch(e){}}
  else{/* owner is the host device */}}
};
// ---- guest ----
function joinGame(cd){
  cd=cd.toUpperCase().trim();
  peer=new Peer();isHost=false;
  peer.on('open',()=>{hostConn=peer.connect(id(cd),{reliable:true});
    hostConn.on('open',()=>hostConn.send({t:'hello',name:(L=='en'?'Player':'لاعب')+' '+cd.slice(0,2)}));
    hostConn.on('data',m=>{
      if(m.t=='lobby'){MP_lobby=m.list;$('mpTitle').textContent=(L=='en'?'Room:':'الغرفة:')+' '+cd;renderLobby();show('popMp')}
      else if(m.t=='full'){toast(L=='en'?'Game already started':'اللعبة بدأت بالفعل')}
      else if(m.t=='start'){G=m.G;ME=seat>=0?seat:MP_lobby.length-1;hide('popMp');enterGame()}
      else if(m.t=='st'){if($('game').classList.contains('hidden'))return;G=m.G;renderAllGuest()}
      else if(m.t=='dealAsk'){G=m.G||G;window.__deal={sq:m.sq,price:m.price,by:m.by,stage:'ask',with:seat};
        $('dealTitle').textContent=(L=='en'?'Offer for ':'عرض على ')+T(BD[m.sq]);
        $('dealDeed').innerHTML=deedHTML(m.sq);
        $('dealMsg').innerHTML=(L=='en'?'Player ':'لاعب ')+(m.by+1)+(L=='en'?' offers ':' يعرض ')+'<b>'+AR9(m.price)+'</b>'+(L=='en'?' — do you accept?':' — هل تقبل؟');
        $('dealOfferRow').classList.add('hidden');$('dealAnsRow').classList.remove('hidden');show('popDeal')}
      else if(m.t=='dealCounter'){$('dealTitle').textContent=(L=='en'?'Negotiate: ':'تفاوض على: ')+T(BD[m.sq]);
        $('dealDeed').innerHTML=deedHTML(m.sq);
        $('dealMsg').innerHTML=(L=='en'?'Owner counters with ':'المالك يريد ')+'<b>'+AR9(m.price)+'</b>';
        $('dealOfferRow').classList.add('hidden');$('dealAnsRow').classList.remove('hidden');show('popDeal')}
      else if(m.t=='dealRes'){toast(m.txt)}
    });
    hostConn.on('close',()=>{toast(L=='en'?'Host left the room':'المضيف غادر الغرفة');setTimeout(()=>location.reload(),1500)})});
  peer.on('error',e=>{if(e.type=='peer-unavailable')toast(L=='en'?'Room not found':'الغرفة غير موجودة');else toast((L=='en'?'Connection error: ':'خطأ في الاتصال: ')+e.type)});
}
function renderAllGuest(){renderAll();
  // mirror host-driven popups for my turn
  if(G.pending&&ME==G.turn){
    if(G.pending.kind=='buy')showBuy(G.pending.sq);
    else if(G.pending.kind=='card'){const c=G.pending.card,kind=G.pending.deck;
      $('cardKind').textContent=kind=='luck'?(L=='en'?'🍀 Luck Card':'🍀 كارت حظ'):(L=='en'?'⚖️ Court Card':'⚖️ كارت محكمة');
      $('cardFace').className='cardface '+(kind=='luck'?'luck':'court');
      $('cardText').textContent=T(c);show('popCard')}
  }else{hide('popBuy');hide('popCard')}}
// guest action overrides
function guestWire(){
  $('btnRoll').onclick=()=>send({k:'roll'});
  $('btnEnd').onclick=()=>send({k:'end'});
  $('cardOk').onclick=()=>{hide('popCard');send({k:'cardok'})};
  $('buyYes').onclick=()=>{hide('popBuy');send({k:'buy',yes:true})};
  $('buyNo').onclick=()=>{hide('popBuy');send({k:'buy',yes:false})};
  $('jailRoll').onclick=()=>send({k:'jail',how:'roll'});
  $('jailPay').onclick=()=>send({k:'jail',how:'pay'});
  $('jailCard').onclick=()=>send({k:'jail',how:'card'});
  window.actBuild=i=>send({k:'build',i});window.actSellB=i=>send({k:'sellb',i});
  window.actMort=i=>send({k:'mort',i});window.actUnmort=i=>send({k:'unmort',i});
  $('btnDeal').onclick=()=>{const i=G?G.players[G.turn].pos:-1;if(i>=0&&buyable(i)&&ownerOf(i)>=0&&ownerOf(i)!=G.turn){
    $('dealTitle').textContent=(L=='en'?'Negotiate: ':'تفاوض على: ')+T(BD[i]);$('dealDeed').innerHTML=deedHTML(i);
    $('dealMsg').innerHTML=(L=='en'?'Owner: ':'المالك: ')+G.players[ownerOf(i)].name;
    $('dealPrice').value=Math.round(BD[i].p*1.2);$('dealOfferRow').classList.remove('hidden');$('dealAnsRow').classList.add('hidden');show('popDeal')}};
  $('dealSend').onclick=()=>{hide('popDeal');send({k:'offer',sq:G.players[G.turn].pos,price:parseInt($('dealPrice').value)||0})};
  $('dealCancel').onclick=()=>hide('popDeal');
  $('dealYes').onclick=()=>{hide('popDeal');send({k:'dealAns',yes:true})};
  $('dealNo').onclick=()=>{hide('popDeal');send({k:'dealAns',yes:false})};
  $('loanTake').onclick=()=>{send({k:'loan'});hide('popLoan')};
  $('loanPay').onclick=()=>{send({k:'repay'});hide('popLoan')};
}
function send(o){if(hostConn&&hostConn.open)hostConn.send({t:'act',a:o})}
MP={isHost:()=>isHost,mySeat:()=>seat,send,online:()=>!!peer,dealNotify:(pi,t)=>MP_API.dealNotify(pi,t),dealCounter:(pi,sq,pr)=>MP_API.dealCounter(pi,sq,pr),dealAsk:(ow,by,sq,pr)=>MP_API.dealAsk(ow,by,sq,pr),bySeat:pi=>pi};
function renderLobby(){$('mpList').innerHTML=(MP_lobby||[]).map((p,i)=>'<div class="pl"><span class="dot" style="background:'+PCOL[i%6]+'"></span>'+p.name+'</div>').join('')}
let MP_lobby=[];
$('mpLeave').onclick=()=>{try{peer&&peer.destroy()}catch(e){}hide('popMp')};
// menu buttons
$('btnHost').onclick=()=>hostGame(parseInt($('roundCap').value));
$('btnJoinGo').onclick=()=>{const cd=$('joinCode').value;if(cd.trim().length>=3)joinGame(cd);guestWire()};

})();
