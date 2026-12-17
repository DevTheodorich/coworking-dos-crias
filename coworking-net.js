/* Coworking dos crias — camada de rede no Firebase (login com nick e senha, ou Google, + Realtime Database).
   Imita a mesma interface que o jogo usava no Claude (window.claude.use('room'|'db'|'user')),
   então o index.html quase não muda. */
(function(){
  const cfg=window.FIREBASE_CONFIG||{};
  const $=s=>document.querySelector(s);

  // ---------- tela de login ----------
  const ov=document.createElement('div');ov.className='ov';ov.id='loginOv';ov.style.zIndex='20';ov.style.background='#191a24';
  ov.innerHTML='<div class="card" style="text-align:center"><h2>Coworking dos crias</h2>'+
    '<p id="lgP">Entre com seu nick e senha. Se é sua primeira vez, crie a conta: seu boneco e seu pet ficam salvos nela.</p>'+
    '<form id="lgForm" style="text-align:left" autocomplete="on"><label for="lgNick">Nick</label><input type="text" id="lgNick" maxlength="16" autocomplete="username" placeholder="Ex.: ze_da_infra">'+
    '<label for="lgPass">Senha</label><input type="password" id="lgPass" maxlength="64" autocomplete="current-password" placeholder="Pelo menos 6 caracteres">'+
    '<div class="row2" style="margin-top:12px"><button type="submit" class="go" id="lgIn" style="margin:0">Entrar</button><button type="button" class="go ghost" id="lgNew" style="margin:0">Criar conta</button></div></form>'+
    '<p id="lgErr" role="status" style="color:#b3261e;margin:12px 0 0;min-height:1.2em"></p>'+
    '<button type="button" id="lgBtn" style="background:none;border:0;color:#8a8fa3;text-decoration:underline;font:inherit;font-size:13px;cursor:pointer;margin-top:6px">Entrar com Google</button></div>';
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
      me=u;ov.classList.remove('on');window.cwUid=u.uid;
      const nick=pendingNick||(u.displayName||'').split(' ')[0].slice(0,16);
      // boneco salvo na conta: carrega de qualquer aparelho
      rtdb.ref('perfis/'+u.uid).once('value').then(s=>s.val(),()=>null).then(prof=>{
        window.cwLastProfile={uid:u.uid,prof:prof&&typeof prof==='object'?prof:null,nick};window.dispatchEvent(new CustomEvent('cw-profile',{detail:window.cwLastProfile}));
        resolveAuth(u);
      });
      if(!$('#logoutBtn')){const b=document.createElement('button');b.className='hbtn';b.id='logoutBtn';b.textContent='Sair';b.onclick=()=>auth.signOut().then(()=>location.reload());$('header').append(b)}
    }else ov.classList.add('on');
  });
  // ---------- login com nick + senha (vira um e-mail interno, ninguém vê) ----------
  let pendingNick='';
  const slug=n=>n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,'_').replace(/[^a-z0-9_.-]/g,'');
  const MSG={'auth/email-already-in-use':'Esse nick já tem dono. Se é seu, clique em Entrar.','auth/weak-password':'A senha precisa ter pelo menos 6 caracteres.',
    'auth/invalid-credential':'Nick ou senha errados.','auth/invalid-login-credentials':'Nick ou senha errados.','auth/wrong-password':'Nick ou senha errados.','auth/user-not-found':'Esse nick não existe ainda. Clique em Criar conta.',
    'auth/too-many-requests':'Muitas tentativas. Espera um pouquinho e tenta de novo.','auth/operation-not-allowed':'O login por senha ainda não foi ligado no Firebase.','auth/network-request-failed':'Sem internet agora.'};
  function nickLogin(create){
    lgErr('');const raw=$('#lgNick').value.trim(),pw=$('#lgPass').value,sl=slug(raw);
    if(sl.length<3){lgErr('O nick precisa ter pelo menos 3 letras ou números.');$('#lgNick').focus();return}
    if(pw.length<6){lgErr('A senha precisa ter pelo menos 6 caracteres.');$('#lgPass').focus();return}
    const email=sl+'@jogador.coworkingdoscrias.com';pendingNick=raw.slice(0,16);
    $('#lgIn').disabled=$('#lgNew').disabled=true;
    const p=create?auth.createUserWithEmailAndPassword(email,pw).then(c=>c.user.updateProfile({displayName:raw.slice(0,16)}).catch(()=>{})):auth.signInWithEmailAndPassword(email,pw);
    p.catch(e=>lgErr(MSG[e&&e.code]||('Não deu pra entrar: '+(e&&(e.code||e.message))))).finally(()=>{$('#lgIn').disabled=$('#lgNew').disabled=false});
  }
  $('#lgForm').addEventListener('submit',e=>{e.preventDefault();nickLogin(false)});
  $('#lgNew').addEventListener('click',()=>nickLogin(true));
  window.cwSaveProfile=d=>{if(!me)return Promise.resolve();const v={n:String(d.n||'').slice(0,16),c:d.c|0,p:d.p|0,m:d.m|0,k:d.k|0,pn:String(d.pn||'').slice(0,14),av:String(d.av||'').slice(0,140),at:firebase.database.ServerValue.TIMESTAMP};return rtdb.ref('perfis/'+me.uid).set(v).catch(()=>{})};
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
  // Dono do jogo (o único que nomeia e tira admins) e admins nomeados por ele (admins/<uid>).
  // As regras do Firebase (database.rules.json) checam o mesmo, então isso não dá pra burlar mexendo no código.
  const ADMIN_EMAIL='migueldietrich@gmail.com';
  const isOwner=()=>!!(me&&me.email&&me.email.toLowerCase()===ADMIN_EMAIL&&me.emailVerified);
  let admFlag=false;const isAdmin=()=>isOwner()||admFlag;window.cwIsAdmin=isAdmin;window.cwIsOwner=isOwner;
  // fica de olho: se o dono te nomear (ou tirar) com o jogo aberto, o jogo avisa
  const admCheck=authReady.then(u=>new Promise(res=>{if(!u)return res(false);let first=true;
    if(isOwner())rtdb.ref('dono/'+u.uid).set(true).catch(()=>{});
    rtdb.ref('admins/'+u.uid).on('value',s=>{const v=s.exists(),was=admFlag;admFlag=v;if(first){first=false;res(v)}else if(v!==was&&!isOwner())window.dispatchEvent(new CustomEvent('cw-admin-change',{detail:{admin:v}}))},()=>{if(first){first=false;res(false)}})}));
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
    // ping: mede quanto tempo o servidor leva pra confirmar uma escrita pequena e publica na presença (aparece na lista de online)
    let pingMs=-1;const pingT=()=>{if(!active||!connected||!Object.keys(mine).length)return;const t=performance.now();
      myRef.child('pg').set(pingMs<0?0:pingMs).then(()=>{pingMs=Math.min(9999,Math.round(performance.now()-t));mine.pg=pingMs;window.cwMyPing=pingMs}).catch(()=>{})};
    setTimeout(pingT,3000);setInterval(pingT,5000);
    return{
      presence(patch){for(const k in patch){if(patch[k]===null||patch[k]===undefined)delete mine[k];else mine[k]=patch[k]}
        if(!wt)wt=setTimeout(write,Math.max(0,90-(Date.now()-last)));return Promise.resolve()},
      reclaim(){if(kicked)return;claim=now();active=true;myRef.onDisconnect().remove();write()},
      // fila de espera quando a sala está cheia (limite do rack): sai da presença sem desconectar
      standby(on){if(kicked)return;if(on){if(!active)return;active=false;try{myRef.onDisconnect().cancel()}catch(e){}myRef.remove().catch(()=>{})}else if(!active){claim=now();active=true;myRef.onDisconnect().remove();write()}},
      myClaim:()=>claim,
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
  const userApi={id:async()=>me&&me.uid,isOwner:async()=>{await admCheck;return isAdmin()},canEdit:async()=>{await admCheck;return isAdmin()},can:async()=>true,me:async()=>({id:me&&me.uid,name:me&&me.displayName||''})};

  // ---------- STUN/TURN compartilhado pela voz e pelo compartilhamento de tela ----------
  // STUN acha o caminho direto entre duas pessoas. Quando a rede bloqueia (4G, rede de empresa), só um servidor TURN resolve:
  // configure em firebase-config.js (CW_TURN_URL com o link de credenciais do Metered/Open Relay, ou CW_TURN com a lista pronta).
  const STUN=[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302','stun:stun.cloudflare.com:3478']}];
  const ICE={iceServers:STUN.concat(Array.isArray(window.CW_TURN)?window.CW_TURN:[])};
  let iceAt=0;
  // CW_TURN_URL pode ser o porteiro (Cloudflare Worker, recomendado: só entrega credencial pra quem está logado)
  // ou, no modo antigo, o link direto da Metered com ?apiKey= (qualquer um que abrir o código consegue usar).
  function loadTurn(){if(!window.CW_TURN_URL)return Promise.resolve();iceAt=Date.now();const url=String(window.CW_TURN_URL);
    const req=/[?&]apiKey=/.test(url)?fetch(url):authReady.then(u=>u&&u.getIdToken()).then(t=>{if(!t)throw new Error('sem login');return fetch(url,{headers:{Authorization:'Bearer '+t}})});
    return req.then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()})
      .then(l=>{const ok=(Array.isArray(l)?l:[]).filter(s=>s&&(typeof s.urls==='string'||Array.isArray(s.urls)));if(ok.length)ICE.iceServers=STUN.concat(ok)})
      .catch(e=>{console.warn('TURN: não consegui pegar as credenciais',e);iceAt=0})}
  let iceReady=loadTurn();
  const freshIce=()=>{if(window.CW_TURN_URL&&Date.now()-iceAt>2.5*3600e3)iceReady=loadTurn();return iceReady};
  const hasTurn=()=>ICE.iceServers.some(s=>[].concat(s.urls||s.url||[]).some(u=>/^turns?:/.test(u)));
  window.cwTurnStatus=()=>({configurado:!!(window.CW_TURN_URL||window.CW_TURN),ativo:hasTurn()});

  // ---------- compartilhamento de tela (WebRTC, sinalização pelo Realtime Database) ----------
  function makeShare(u,key){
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
      await freshIce();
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

  // ---------- voz por proximidade (WebRTC em malha, sinalização no RTDB) ----------
  // Quem entra na voz aparece em voice/{uid}. Cada par conversa por vsig/{menorUid_maiorUid}:
  // o uid menor faz a oferta, o maior responde. O volume de cada pessoa é decidido no jogo pela distância.
  function makeVoice(u){
    const TS=firebase.database.ServerValue.TIMESTAMP,me=u.uid,myRef=rtdb.ref('voice/'+me);
    let on=false,mic=null,ctx=null,vlist={},myAn=null,muted=false;const peers=new Map(),listH=[],fails={};
    const LS=k=>{try{return localStorage.getItem(k)||''}catch(e){return ''}};
    const ac=()=>{if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();const o=LS('cw.outId');if(o&&ctx.setSinkId)ctx.setSinkId(o).catch(()=>{})}return ctx};
    const micC=()=>{const id=LS('cw.micId');return{audio:Object.assign({echoCancellation:true,noiseSuppression:true,autoGainControl:true},id?{deviceId:{exact:id}}:{})}};
    const pairOf=o=>me<o?me+'_'+o:o+'_'+me;
    const addCand=(pc,c,q)=>{if(!c)return;if(pc.remoteDescription&&pc.remoteDescription.type)pc.addIceCandidate(c).catch(()=>{});else q.push(c)};
    const flush=(pc,q)=>{while(q.length)pc.addIceCandidate(q.shift()).catch(()=>{})};
    rtdb.ref('voice').on('value',s=>{vlist=s.val()||{};listH.forEach(h=>h(vlist));if(on)sync()},()=>{});
    function sync(){for(const o of Object.keys(vlist))if(o!==me&&!peers.has(o))connect(o);for(const o of [...peers.keys()])if(!vlist[o])drop(o,true)}
    function drop(o,clean){const p=peers.get(o);if(!p)return;peers.delete(o);clearTimeout(p.wd);p.refs.forEach(r=>r.off());try{p.pc&&p.pc.close()}catch(e){}
      try{p.src&&p.src.disconnect();p.gain&&p.gain.disconnect();p.pan&&p.pan.disconnect()}catch(e){}if(p.audio){p.audio.srcObject=null}
      if(clean&&me<o)rtdb.ref('vsig/'+pairOf(o)).remove().catch(()=>{})}
    function attach(p,st){if(!st||p.stream===st)return;p.stream=st;
      const au=new Audio();au.srcObject=st;au.muted=true;au.play().catch(()=>{});p.audio=au; // o Chrome só solta o áudio remoto pro WebAudio com um <audio> ligado
      const c=ac();p.src=c.createMediaStreamSource(st);p.gain=c.createGain();p.gain.gain.value=p.g||0;p.an=c.createAnalyser();p.an.fftSize=512;p.src.connect(p.an);p.src.connect(p.gain);
      if(c.createStereoPanner){p.pan=c.createStereoPanner();p.gain.connect(p.pan);p.pan.connect(c.destination)}else p.gain.connect(c.destination)}
    function newPc(o,p){const pc=new RTCPeerConnection(ICE);
      pc.ontrack=e=>attach(p,e.streams[0]||new MediaStream([e.track]));
      pc.onconnectionstatechange=()=>{const st=pc.connectionState;if(st==='connected')fails[o]=0;clearTimeout(p.dt);
        // caiu e não voltou em 8 s: refaz a conexão
        if(st==='disconnected')p.dt=setTimeout(()=>{if(pc.connectionState==='disconnected'&&peers.get(o)===p&&me<o){drop(o,false);if(on&&vlist[o])connect(o)}},8000);
        if(st==='failed'){fails[o]=(fails[o]||0)+1;if(peers.get(o)===p&&me<o){drop(o,false);setTimeout(()=>{if(on&&vlist[o]&&!peers.has(o))connect(o)},1500)}}};
      return pc}
    function connect(o){
      const base=rtdb.ref('vsig/'+pairOf(o)),p={refs:[],pc:null,sid:null};peers.set(o,p);
      if(me<o){
        const sid=Math.random().toString(36).slice(2,10),pc=p.pc=newPc(o,p),q=[];p.sid=sid;
        if(mic)mic.getTracks().forEach(t=>pc.addTrack(t,mic));else pc.addTransceiver('audio',{direction:'recvonly'});
        pc.onicecandidate=e=>{if(e.candidate)base.child('ca'+sid).push(e.candidate.toJSON())};
        pc.createOffer().then(of=>base.set({sid,offer:{type:of.type,sdp:of.sdp}}).then(()=>pc.setLocalDescription(of))).then(()=>{
          if(peers.get(o)!==p)return;const a=base.child('ans'+sid),c=base.child('cb'+sid);p.refs.push(a,c);
          a.on('value',s=>{const v=s.val();if(v&&!pc.currentRemoteDescription)pc.setRemoteDescription(v).then(()=>flush(pc,q)).catch(()=>{})});
          c.on('child_added',s=>addCand(pc,s.val(),q));
        }).catch(()=>{});
        p.wd=setTimeout(()=>{if(peers.get(o)===p&&pc.connectionState!=='connected'){fails[o]=(fails[o]||0)+1;drop(o,false);if(on&&vlist[o])connect(o)}},20000);
      }else{
        const sref=base.child('sid');p.refs.push(sref);
        // quem responde também percebe quando não conecta (pro aviso de rede bloqueada)
        const chk=()=>{if(peers.get(o)!==p)return;if(!p.pc||p.pc.connectionState!=='connected')fails[o]=(fails[o]||0)+1;p.wd=setTimeout(chk,25000)};p.wd=setTimeout(chk,25000);
        sref.on('value',async s=>{const sid=s.val();if(!sid||sid===p.sid)return;
          const of=(await base.child('offer').once('value')).val();if(!of||peers.get(o)!==p)return;
          if(p.pc){try{p.pc.close()}catch(e){}p.refs.splice(1).forEach(r=>r.off())}
          p.sid=sid;const pc=p.pc=newPc(o,p),q=[];
          pc.onicecandidate=e=>{if(e.candidate)base.child('cb'+sid).push(e.candidate.toJSON())};
          try{await pc.setRemoteDescription(of);if(mic)mic.getTracks().forEach(t=>pc.addTrack(t,mic));const an=await pc.createAnswer();await pc.setLocalDescription(an);await base.child('ans'+sid).set({type:an.type,sdp:an.sdp});flush(pc,q)}catch(e){return}
          const c=base.child('ca'+sid);p.refs.push(c);c.on('child_added',x=>addCand(pc,x.val(),q));
        });
      }
    }
    async function join(name){
      if(on)return{mic:!!mic};ac().resume().catch(()=>{});
      try{mic=await navigator.mediaDevices.getUserMedia(micC())}catch(e){try{mic=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e2){mic=null}}
      if(mic){const c=ac(),src=c.createMediaStreamSource(mic);myAn=c.createAnalyser();myAn.fftSize=512;src.connect(myAn)}
      await freshIce();muted=false;on=true;myRef.onDisconnect().remove();
      await myRef.set({n:String(name||'Alguém').slice(0,32),mic:!!mic,mute:false,at:TS});sync();
      return{mic:!!mic};
    }
    async function leave(){if(!on)return;on=false;[...peers.keys()].forEach(o=>drop(o,true));
      if(mic){mic.getTracks().forEach(t=>t.stop());mic=null}myAn=null;try{myRef.onDisconnect().cancel()}catch(e){}await myRef.remove().catch(()=>{})}
    const lvl=an=>{if(!an)return 0;const b=new Uint8Array(an.fftSize);an.getByteTimeDomainData(b);let s=0;for(let i=0;i<b.length;i++){const v=(b[i]-128)/128;s+=v*v}return Math.sqrt(s/b.length)};
    return{join,leave,isOn:()=>on,hasMic:()=>!!mic,list:()=>vlist,onList(h){listH.push(h);h(vlist)},
      setMuted(m){muted=!!m;if(mic)mic.getTracks().forEach(t=>t.enabled=!muted);if(on)myRef.update({mute:muted}).catch(()=>{})},isMuted:()=>muted,
      mix(o,g,pan){const p=peers.get(o);if(!p)return;p.g=g;const c=ctx;if(!c||!p.gain)return;p.gain.gain.setTargetAtTime(g,c.currentTime,.12);if(p.pan)p.pan.pan.setTargetAtTime(pan,c.currentTime,.12)},
      level:o=>{const p=peers.get(o);return p?lvl(p.an)*(p.g||0):0},myLevel:()=>muted?0:lvl(myAn),
      // troca o microfone sem derrubar a chamada; e a saída de som (fone/alto-falante)
      async setMic(id){try{localStorage.setItem('cw.micId',id||'')}catch(e){}if(!on)return true;let nm;try{nm=await navigator.mediaDevices.getUserMedia(micC())}catch(e){return false}
        const tr=nm.getAudioTracks()[0];if(!tr)return false;tr.enabled=!muted;for(const p of peers.values()){const snd=p.pc&&p.pc.getSenders().find(x=>x.track&&x.track.kind==='audio');if(snd)snd.replaceTrack(tr).catch(()=>{})}
        if(mic)mic.getTracks().forEach(t=>t.stop());mic=nm;const c=ac(),src=c.createMediaStreamSource(mic);myAn=c.createAnalyser();myAn.fftSize=512;src.connect(myAn);return true},
      async setOut(id){try{localStorage.setItem('cw.outId',id||'')}catch(e){}if(ctx&&ctx.setSinkId){try{await ctx.setSinkId(id||'');return true}catch(e){return false}}return !!(window.AudioContext&&AudioContext.prototype.setSinkId)},
      state:o=>{const p=peers.get(o);return p&&p.pc?p.pc.connectionState:'none'},fails:o=>fails[o]||0,hasTurn,resume(){ctx&&ctx.resume().catch(()=>{})}};
  }
  window.cwVoiceReady=authReady.then(u=>makeVoice(u));

  // ---------- ferramentas do admin ----------
  window.cwAdminReady=authReady.then(()=>admCheck).then(()=>{
    if(!isAdmin())return null;
    const TS=firebase.database.ServerValue.TIMESTAMP;
    return{
      owner:isOwner(),
      setAdmin:(uid,n)=>rtdb.ref('admins/'+uid).set({n:String(n||'Alguém').slice(0,24),at:TS}),
      unsetAdmin:uid=>rtdb.ref('admins/'+uid).remove(),
      onAdmins:cb=>rtdb.ref('admins').on('value',s=>cb(s.val()||{}),()=>cb({})),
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
