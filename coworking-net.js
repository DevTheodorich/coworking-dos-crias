/* Coworking dos crias — camada de rede no Firebase (login Google + Realtime Database).
   Imita a mesma interface que o jogo usava no Claude (window.claude.use('room'|'db'|'user')),
   então o index.html quase não muda. */
(function(){
  const cfg=window.FIREBASE_CONFIG||{};
  const $=s=>document.querySelector(s);

  // ---------- tela de login ----------
  const ov=document.createElement('div');ov.className='ov';ov.id='loginOv';ov.style.zIndex='20';ov.style.background='#191a24';
  ov.innerHTML='<div class="card" style="text-align:center"><h2>Coworking dos crias</h2><p id="lgP">Entre com sua conta Google pra encontrar a galera no salão.</p><button class="go" id="lgBtn">Entrar com Google</button><p id="lgErr" style="color:#b3261e;margin:12px 0 0;min-height:1.2em"></p></div>';
  document.body.append(ov);
  const lgErr=t=>{$('#lgErr').textContent=t};

  const configured=window.firebase&&cfg.apiKey&&!/^COLE/.test(cfg.apiKey)&&cfg.databaseURL&&!/^COLE/.test(cfg.databaseURL);
  if(!configured){
    ov.classList.add('on');$('#lgBtn').hidden=true;
    lgErr(window.firebase?'Falta configurar o firebase-config.js (veja o README).':'Não consegui carregar o Firebase. Confira sua internet.');
    window.claude={use:async()=>null};return;
  }

  firebase.initializeApp(cfg);
  const auth=firebase.auth(),rtdb=firebase.database();
  // relógio do servidor, pra todo mundo ver o vídeo da TV no mesmo ponto
  let srvOff=0;rtdb.ref('.info/serverTimeOffset').on('value',s=>{srvOff=s.val()||0});window.serverNow=()=>Date.now()+srvOff;
  let resolveAuth;const authReady=new Promise(r=>resolveAuth=r);
  let me=null;

  auth.onAuthStateChanged(u=>{
    if(u){
      me=u;ov.classList.remove('on');resolveAuth(u);
      // sugere o primeiro nome do Google como apelido
      try{if(!localStorage.getItem('vila.me')){const n=$('#nick');if(n&&!n.value)n.value=(u.displayName||'').split(' ')[0].slice(0,16)}}catch(e){}
      if(!$('#logoutBtn')){const b=document.createElement('button');b.className='hbtn';b.id='logoutBtn';b.textContent='Sair';b.onclick=()=>auth.signOut().then(()=>location.reload());$('header').append(b)}
    }else ov.classList.add('on');
  });
  $('#lgBtn').addEventListener('click',()=>{
    lgErr('');const prov=new firebase.auth.GoogleAuthProvider();
    auth.signInWithPopup(prov).catch(e=>{
      if(e&&(e.code==='auth/popup-blocked'||e.code==='auth/operation-not-supported-in-this-environment'))return auth.signInWithRedirect(prov);
      if(e&&e.code==='auth/unauthorized-domain')lgErr('Esse endereço não está liberado no Firebase (Authentication > Settings > Authorized domains).');
      else if(e&&e.code!=='auth/popup-closed-by-user'&&e.code!=='auth/cancelled-popup-request')lgErr('Não deu pra entrar: '+(e.code||e.message));
    });
  });

  // ---------- room: presença de quem está no salão ----------
  const tab=Math.random().toString(36).slice(2,8);
  let roomObj=null;
  function makeRoom(u){
    const key=u.uid+'_'+tab,myRef=rtdb.ref('presence/'+key),pref=rtdb.ref('presence');
    const mine={},peers=new Map(),peerH=[],connH=[];
    let pend={joined:[],updated:[],left:[]},sched=false,connected=false,wt=null,last=0;
    const mk=(k,v)=>Object.freeze({peer:k,by:k.split('_')[0],isMe:k.startsWith(u.uid+'_'),sameTab:k===key,kind:'viewer',guest:false,presence:Object.freeze(v||{}),updatedAt:Date.now()});
    const flush=()=>{sched=false;const ch={peers:[...peers.values()],joined:pend.joined,updated:pend.updated,left:pend.left};pend={joined:[],updated:[],left:[]};peerH.forEach(h=>{try{h(ch)}catch(e){console.error(e)}})};
    const q=(t,p)=>{pend[t].push(p);if(!sched){sched=true;requestAnimationFrame(flush)}};
    pref.on('child_added',s=>{const p=mk(s.key,s.val());peers.set(s.key,p);q('joined',p)});
    pref.on('child_changed',s=>{const p=mk(s.key,s.val());peers.set(s.key,p);q('updated',p)});
    pref.on('child_removed',s=>{const p=peers.get(s.key)||mk(s.key,{});peers.delete(s.key);q('left',p)});
    rtdb.ref('.info/connected').on('value',s=>{
      connected=!!s.val();
      if(connected){myRef.onDisconnect().remove();if(Object.keys(mine).length)myRef.set(mine).catch(()=>{})}
      connH.forEach(h=>h(connected));
    });
    const write=()=>{wt=null;last=Date.now();myRef.set(mine).catch(e=>console.warn('presença',e))};
    return{
      presence(patch){for(const k in patch){if(patch[k]===null||patch[k]===undefined)delete mine[k];else mine[k]=patch[k]}
        if(!wt)wt=setTimeout(write,Math.max(0,90-(Date.now()-last)));return Promise.resolve()},
      onPeers(h){peerH.push(h);return()=>{const i=peerH.indexOf(h);if(i>=0)peerH.splice(i,1)}},
      onConnection(h){connH.push(h);setTimeout(()=>h(connected),0);return()=>{}},
      connected:()=>connected,peers:()=>[...peers.values()],
      emit:async()=>{},on:()=>()=>{}
    };
  }

  // ---------- db: mural e TV ----------
  function makeDb(u){
    return{
      doc(path){const ref=rtdb.ref(path);return{
        onSnapshot(cb,err){const f=s=>{const v=s.val();cb({exists:v!==null,data:()=>v})};ref.on('value',f,err);return()=>ref.off('value',f)},
        set(v){return ref.set(Object.assign({},v,{uid:u.uid}))},
        delete(){return ref.remove()}}},
      collection(path){let lim=50;const api={orderBy(){return api},limit(n){lim=n;return api},
        onSnapshot(cb,err){const qq=rtdb.ref(path).orderByChild('at').limitToLast(lim);
          const f=s=>{const docs=[];s.forEach(c=>{const v=c.val();docs.push({id:c.key,data:()=>v});return false});docs.reverse();cb({docs})};
          qq.on('value',f,err);return()=>qq.off('value',f)}};return api}
    };
  }

  // ---------- user ----------
  const userApi={id:async()=>me&&me.uid,isOwner:async()=>false,canEdit:async()=>false,can:async()=>true,me:async()=>({id:me&&me.uid,name:me&&me.displayName||''})};

  window.claude={use:async name=>{
    const u=await authReady;
    if(name==='room')return roomObj||(roomObj=makeRoom(u));
    if(name==='db')return makeDb(u);
    if(name==='user')return userApi;
    return null;
  }};
})();
