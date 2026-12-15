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
  // Uma conta = um boneco. A chave da presença é o próprio uid; se a mesma conta abrir outra aba
  // ou outro aparelho, a aba mais nova assume e a antiga fica em espera (pode retomar).
  // Batimento a cada 20 s: quem some sem avisar (aba travada, internet caída) sai da sala em até 1 min.
  const tab=Math.random().toString(36).slice(2,8);
  let roomObj=null;
  // Admin do jogo. As regras do Firebase (database.rules.json) checam o mesmo e-mail, então isso não dá pra burlar mexendo no código.
  const ADMIN_EMAIL='migueldietrich@gmail.com';
  const isAdmin=()=>!!(me&&me.email&&me.email.toLowerCase()===ADMIN_EMAIL&&me.emailVerified);
  function makeRoom(u){
    const key=u.uid,myRef=rtdb.ref('presence/'+key),pref=rtdb.ref('presence');
    const mine={},peers=new Map(),peerH=[],connH=[];
    let pend={joined:[],updated:[],left:[]},sched=false,connected=false,wt=null,last=0,active=true,kicked=false,claim=window.serverNow?window.serverNow():Date.now();const started=Date.now();
    const now=()=>window.serverNow?window.serverNow():Date.now();
    const STALE=70000;
    const fresh=v=>!!v&&typeof v==='object'&&(typeof v.hb!=='number'||now()-v.hb<STALE);
    const mk=(k,v)=>Object.freeze({peer:k,by:k,isMe:k===key,sameTab:k===key,kind:'viewer',guest:false,presence:Object.freeze(v||{}),updatedAt:Date.now()});
    const flush=()=>{sched=false;const ch={peers:[...peers.values()],joined:pend.joined,updated:pend.updated,left:pend.left};pend={joined:[],updated:[],left:[]};peerH.forEach(h=>{try{h(ch)}catch(e){console.error(e)}})};
    const q=(t,p)=>{pend[t].push(p);if(!sched){sched=true;requestAnimationFrame(flush)}};
    const upsert=(k,v)=>{if(k.includes('_'))return; // formato antigo (uma presença por aba): ignora
      if(!fresh(v)){if(peers.has(k)){const p=peers.get(k);peers.delete(k);q('left',p)}return}
      const had=peers.has(k);const p=mk(k,v);peers.set(k,p);q(had?'updated':'joined',p)};
    pref.on('child_added',s=>upsert(s.key,s.val()));
    pref.on('child_changed',s=>upsert(s.key,s.val()));
    pref.on('child_removed',s=>{const p=peers.get(s.key);if(p){peers.delete(s.key);q('left',p)}});
    setInterval(()=>{for(const [k,p] of peers)if(k!==key&&!fresh(p.presence)){peers.delete(k);q('left',p)}},10000);
    // outra aba/aparelho da mesma conta assumiu?
    // expulsão e banimento (só o admin consegue escrever em kicks/ e bans/)
    const kickOut=(kind,v)=>{if(kicked)return;kicked=true;active=false;try{myRef.onDisconnect().cancel()}catch(e){}myRef.remove().catch(()=>{});window.dispatchEvent(new CustomEvent('cw-kicked',{detail:{kind}}))};
    rtdb.ref('kicks/'+u.uid).on('value',s=>{const v=s.val();if(v&&+v.at>started-5000+(srvOff||0))kickOut('kick',v)},()=>{});
    rtdb.ref('bans/'+u.uid).on('value',s=>{const v=s.val();if(v!==null&&v!==undefined)kickOut('ban',v)},()=>{});
    myRef.on('value',s=>{const v=s.val();if(kicked)return;if(active&&v&&v.tab&&v.tab!==tab&&(+v.claim||0)>=claim){active=false;try{myRef.onDisconnect().cancel()}catch(e){}window.dispatchEvent(new CustomEvent('cw-othertab'))}});
    rtdb.ref('.info/connected').on('value',s=>{
      connected=!!s.val();
      if(connected&&active){myRef.onDisconnect().remove();if(Object.keys(mine).length)write()}
      connH.forEach(h=>h(connected));
    });
    function write(){wt=null;last=Date.now();if(!active)return;mine.tab=tab;mine.claim=claim;mine.hb=now();myRef.set(mine).catch(e=>console.warn('presença',e))}
    setInterval(()=>{if(active&&connected&&Object.keys(mine).length)write()},20000);
    return{
      presence(patch){for(const k in patch){if(patch[k]===null||patch[k]===undefined)delete mine[k];else mine[k]=patch[k]}
        if(!wt)wt=setTimeout(write,Math.max(0,90-(Date.now()-last)));return Promise.resolve()},
      reclaim(){if(kicked)return;claim=now();active=true;myRef.onDisconnect().remove();write()},
      isActive:()=>active,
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
        setRaw(v){return ref.set(v)},
        delete(){return ref.remove()}}},
      collection(path){let lim=50;const api={orderBy(){return api},limit(n){lim=n;return api},
        onSnapshot(cb,err){const qq=rtdb.ref(path).orderByChild('at').limitToLast(lim);
          const f=s=>{const docs=[];s.forEach(c=>{const v=c.val();docs.push({id:c.key,data:()=>v});return false});docs.reverse();cb({docs})};
          qq.on('value',f,err);return()=>qq.off('value',f)}};return api}
    };
  }

  // ---------- user ----------
  const userApi={id:async()=>me&&me.uid,isOwner:async()=>isAdmin(),canEdit:async()=>isAdmin(),can:async()=>true,me:async()=>({id:me&&me.uid,name:me&&me.displayName||''})};

  // ---------- compartilhamento de tela (WebRTC, sinalização pelo Realtime Database) ----------
  function makeShare(u,key){
    const ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}]};
    const TS=firebase.database.ServerValue.TIMESTAMP;
    let stream=null,stopH=null,countH=null,shares={};const pcs=new Map(),listH=[];
    const shRef=rtdb.ref('shares/'+key),rtcRef=rtdb.ref('rtc/'+key);
    rtdb.ref('shares').on('value',s=>{shares=s.val()||{};listH.forEach(h=>h(shares))});
    const addCand=(pc,c,q)=>{if(!c)return;if(pc.remoteDescription&&pc.remoteDescription.type)pc.addIceCandidate(c).catch(()=>{});else q.push(c)};
    const flush=(pc,q)=>{while(q.length)pc.addIceCandidate(q.shift()).catch(()=>{})};
    const count=()=>countH&&countH(pcs.size);
    function closePc(vk){const x=pcs.get(vk);if(!x)return;try{x.pc.close()}catch(e){}x.refs.forEach(r=>r.off());pcs.delete(vk);count()}
    async function onViewer(s){
      const vk=s.key;if(pcs.has(vk)||!stream)return;
      const pc=new RTCPeerConnection(ICE),q=[],vRef=rtcRef.child(vk),aRef=vRef.child('answer'),cRef=vRef.child('cv');
      pcs.set(vk,{pc,refs:[aRef,cRef]});count();
      stream.getTracks().forEach(t=>pc.addTrack(t,stream));
      pc.onicecandidate=e=>{if(e.candidate)vRef.child('cs').push(e.candidate.toJSON())};
      pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed'||pc.connectionState==='closed')closePc(vk)};
      const offer=await pc.createOffer();await pc.setLocalDescription(offer);
      await vRef.child('offer').set({type:offer.type,sdp:offer.sdp});
      aRef.on('value',a=>{const v=a.val();if(v&&!pc.currentRemoteDescription)pc.setRemoteDescription(v).then(()=>flush(pc,q)).catch(()=>{})});
      cRef.on('child_added',c=>addCand(pc,c.val(),q));
    }
    async function start(meta){
      if(stream)return stream;
      const st=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:{ideal:15,max:24}},audio:true});
      stream=st;st.getVideoTracks()[0].addEventListener('ended',()=>stop());
      await rtcRef.remove().catch(()=>{});
      shRef.onDisconnect().remove();rtcRef.onDisconnect().remove();
      await shRef.set({n:String(meta.n||'Alguém').slice(0,16),at:TS});
      rtcRef.on('child_added',onViewer);rtcRef.on('child_removed',s=>closePc(s.key));
      return st;
    }
    async function stop(){
      const had=!!stream;if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}
      rtcRef.off();[...pcs.keys()].forEach(closePc);
      await shRef.remove().catch(()=>{});await rtcRef.remove().catch(()=>{});
      shRef.onDisconnect().cancel();rtcRef.onDisconnect().cancel();
      if(had&&stopH)stopH();
    }
    function watch(id,video,onState){
      const vRef=rtdb.ref('rtc/'+id+'/'+key),oRef=vRef.child('offer'),cRef=vRef.child('cs');
      const pc=new RTCPeerConnection(ICE),q=[];let done=false;
      pc.ontrack=e=>{if(video.srcObject!==e.streams[0]){video.srcObject=e.streams[0];video.play().catch(()=>{})}onState&&onState('ok')};
      pc.onicecandidate=e=>{if(e.candidate)vRef.child('cv').push(e.candidate.toJSON())};
      pc.onconnectionstatechange=()=>onState&&onState(pc.connectionState);
      vRef.onDisconnect().remove();
      vRef.set({req:TS}).then(()=>{if(done)return;
        oRef.on('value',async s=>{const o=s.val();if(!o||pc.currentRemoteDescription)return;
          try{await pc.setRemoteDescription(o);flush(pc,q);const ans=await pc.createAnswer();await pc.setLocalDescription(ans);await vRef.child('answer').set({type:ans.type,sdp:ans.sdp})}catch(e){onState&&onState('failed')}});
        cRef.on('child_added',c=>addCand(pc,c.val(),q));
      }).catch(()=>onState&&onState('denied'));
      return()=>{done=true;oRef.off();cRef.off();try{pc.close()}catch(e){}vRef.remove().catch(()=>{});vRef.onDisconnect().cancel();video.srcObject=null};
    }
    return{key,start,stop,watch,getStream:()=>stream,canShare:!!(navigator.mediaDevices&&navigator.mediaDevices.getDisplayMedia),isSharing:()=>!!stream,
      onList(h){listH.push(h);h(shares)},onViewers(h){countH=h},onStop(h){stopH=h}};
  }
  window.cwShareReady=authReady.then(u=>makeShare(u,u.uid));

  // ---------- ferramentas do admin ----------
  window.cwAdminReady=authReady.then(u=>{
    if(!isAdmin())return null;
    const TS=firebase.database.ServerValue.TIMESTAMP;
    return{
      kick:uid=>rtdb.ref('kicks/'+uid).set({at:TS}).then(()=>rtdb.ref('presence/'+uid).remove()).then(()=>rtdb.ref('shares/'+uid).remove()),
      ban:(uid,n)=>rtdb.ref('bans/'+uid).set({at:TS,n:String(n||'Alguém').slice(0,16)}).then(()=>rtdb.ref('presence/'+uid).remove()).then(()=>rtdb.ref('shares/'+uid).remove()),
      unban:uid=>rtdb.ref('bans/'+uid).remove(),
      onBans:cb=>rtdb.ref('bans').on('value',s=>cb(s.val()||{}),()=>cb({})),
      cleanGhosts:()=>rtdb.ref('presence').once('value').then(s=>{const up={};s.forEach(c=>{if(c.key.includes('_'))up[c.key]=null});const n=Object.keys(up).length;return n?rtdb.ref('presence').update(up).then(()=>n):0}),
      clear:path=>rtdb.ref(path).remove()
    };
  });

  window.claude={use:async name=>{
    const u=await authReady;
    if(name==='room')return roomObj||(roomObj=makeRoom(u));
    if(name==='db')return makeDb(u);
    if(name==='user')return userApi;
    return null;
  }};
})();
