/* ============================================================
   Celular: botões maiores (fáceis de tocar) + chat em "gaveta" embaixo
   - Chat fechado: as mensagens novas aparecem rapidinho no canto (não pegam toque)
   - Chat aberto: gaveta embaixo que sobe junto com o teclado, frases rápidas,
     emojis, toque no nome pra responder (@nome), botão de enviar grande
   ============================================================ */
(function(){
const W=window.CWI||{};
const $=s=>document.querySelector(s);
const MQ=matchMedia('(pointer:coarse),(max-width:820px)');
const body=document.body;
const setTouch=()=>body.classList.toggle('cwtouch',MQ.matches);
setTouch();try{MQ.addEventListener('change',setTouch)}catch(e){MQ.addListener&&MQ.addListener(setTouch)}

const css=`
/* ---------- botões maiores no toque ---------- */
body.cwtouch .cwchips{top:66px!important;right:10px!important;gap:8px!important}
body.cwtouch .cwchip.pconly{display:none}
body.cwtouch .cwchip{min-height:46px;padding:10px 15px!important;font-size:15px!important;border-radius:14px;display:flex;align-items:center;gap:6px}
body.cwtouch #cwMHint{top:10px;right:10px;min-height:46px;padding:0 16px;font-size:15px;border-radius:14px;opacity:.92}
body.cwtouch #cwMHint .kc{display:none}
body.cwtouch #cwAdmStar{top:10px;min-height:46px;min-width:46px;font-size:18px;border-radius:14px}
body.cwtouch #cwOnl{top:12px;left:12px;font-size:13px;padding:9px 12px;opacity:.85}
body.cwtouch #cwOnl li{font-size:14px;padding:6px 0}
body.cwtouch #cwChatB{left:12px!important;right:auto!important;top:56px!important;bottom:auto!important;min-height:48px;padding:0 18px;font-size:16px;border-radius:16px;background:rgba(24,24,28,.85)}
body.cwtouch #cwChatB b{font-size:13px;padding:2px 8px}
body.cwtouch .abtn{width:78px;height:78px;right:16px;bottom:26px;font-size:24px}
body.cwtouch .embtn{width:60px!important;height:60px!important;right:106px!important;bottom:22px!important;font-size:26px!important}
body.cwtouch .joy{width:146px;height:146px;left:16px;bottom:16px}
body.cwtouch .joy i{width:64px;height:64px;margin:-32px 0 0 -32px}
body.cwtouch .pmenu button{padding:13px 12px;font-size:15px}
body.cwtouch .vbar button,body.cwtouch .tvbar button,body.cwtouch .seatbar button{min-height:42px;padding:8px 13px;font-size:14px}
body.cwtouch .mtop button,body.cwtouch #mBtns button{min-height:40px;padding:8px 12px}
body.cwtouch #cwMenu .mx{width:46px;height:46px;font-size:28px}
body.cwtouch #cwMenu .mt{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}
body.cwtouch #cwMenu .mt button{flex:none;padding:11px 15px;font-size:14px}
body.cwtouch #cwMenu .hbtn,body.cwtouch #cwMenu .mbtn{min-height:44px;padding:10px 15px;font-size:14px}
body.cwtouch #cwMenu .tg2 input{width:24px;height:24px}
body.cwtouch #cwMenu .mm{width:96vw;max-height:90dvh}
body.cwtouch #socOv button{min-height:42px}
@media (orientation:landscape) and (max-height:500px){
  body.cwtouch .cwchips{top:58px!important}
  body.cwtouch .cwchip{min-height:40px;padding:7px 12px!important;font-size:14px!important}
  body.cwtouch .joy{width:124px;height:124px;bottom:10px}
  body.cwtouch .abtn{width:68px;height:68px;bottom:14px}
  body.cwtouch .embtn{width:54px!important;height:54px!important;right:94px!important;bottom:12px!important}
}
/* com o chat aberto o analógico e os botões de ação ficam escondidos (a gaveta fica por cima deles) */
body.cwtouch.cwchatopen .joy,body.cwtouch.cwchatopen .abtn,body.cwtouch.cwchatopen #cwChatB,body.cwtouch.cwchatopen #cwToasts{display:none!important}

/* ---------- gaveta do chat ---------- */
body.cwtouch main:not(.nochat) aside{display:flex!important;flex-direction:column}
body.cwtouch main aside{position:fixed!important;left:0!important;right:0!important;top:auto!important;bottom:var(--cwkb,0px)!important;width:auto!important;
  height:min(52dvh,calc(var(--cwvh,100dvh) - 70px));max-height:none!important;z-index:45;border-radius:20px 20px 0 0!important;
  background:rgba(14,15,22,.88)!important;border:1px solid rgba(255,255,255,.14);border-bottom:0;box-shadow:0 -10px 30px rgba(0,0,0,.45)}
body.cwtouch main aside .chathd{flex:none;padding:6px 8px 4px 16px;font-size:16px;position:relative;touch-action:none}
body.cwtouch main aside .chathd::before{content:"";position:absolute;left:50%;top:5px;width:40px;height:4px;margin-left:-20px;border-radius:4px;background:rgba(255,255,255,.3)}
body.cwtouch main aside .chathd small{font-size:13px}
body.cwtouch main aside .chathd button{width:46px;height:46px;font-size:22px;border-radius:12px;margin-top:4px}
body.cwtouch main aside .shares{flex:none}
body.cwtouch main aside .log{flex:1 1 auto;min-height:0;font-size:15px;gap:6px;padding:4px 12px 8px}
body.cwtouch main aside .msg{font-size:15px;padding:7px 12px;border-radius:14px}
body.cwtouch main aside .msg b{cursor:pointer}
body.cwtouch main aside .msg.sys{font-size:13px}
.cwquick{display:none}
body.cwtouch .cwquick{flex:none;display:flex;gap:8px;overflow-x:auto;padding:6px 12px 4px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.cwquick::-webkit-scrollbar{display:none}
.cwquick button{flex:none;min-height:40px;padding:0 15px;border-radius:999px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16);color:#fff;font:700 14px Nunito,system-ui,sans-serif;white-space:nowrap}
.cwquick button.em{padding:0 9px;font-size:21px;min-width:44px}
.cwquick button:active{background:rgba(255,203,61,.3)}
.cwquick i{flex:none;width:1px;background:rgba(255,255,255,.18);margin:4px 2px}
body.cwtouch main aside .send{flex:none;gap:8px;align-items:center;padding:6px 10px calc(10px + env(safe-area-inset-bottom));border-top:0;position:relative}
body.cwtouch main aside .send input{min-height:48px;font-size:16px;padding:0 16px}
body.cwtouch main aside .send button{min-height:48px;min-width:72px;font-size:16px}
.cwcnt{display:none;position:absolute;right:94px;top:50%;margin-top:-8px;font:800 12px Nunito,system-ui,sans-serif;color:#a9a8b8;pointer-events:none}
.cwcnt.on{display:block}.cwcnt.lim{color:#ff8a7a}
@media (orientation:landscape) and (max-height:500px){
  body.cwtouch main aside{right:auto!important;width:min(440px,58vw)!important;height:calc(var(--cwvh,100dvh) - 10px);border-radius:0 20px 0 0!important}
}

/* ---------- mensagens novas com o chat fechado ---------- */
#cwToasts{position:fixed;left:12px;top:116px;z-index:39;display:none;flex-direction:column;gap:6px;pointer-events:none;max-width:min(72vw,360px)}
body.cwtouch #cwToasts{display:flex}
body.cwgame #cwToasts{display:none!important}
#cwToasts .t{background:rgba(14,15,22,.72);color:#f3efe6;border-radius:14px;padding:7px 12px;font:600 14px/1.35 Nunito,system-ui,sans-serif;
  text-shadow:0 1px 2px rgba(0,0,0,.6);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere;
  animation:cwtin .2s ease-out;transition:opacity .4s,transform .4s}
#cwToasts .t.out{opacity:0;transform:translateX(-12px)}
@keyframes cwtin{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
@media (orientation:landscape) and (max-height:500px){#cwToasts{top:108px;max-width:min(40vw,340px)}}
@media (prefers-reduced-motion:reduce){#cwToasts .t{animation:none;transition:none}}
`;
const st=document.createElement('style');st.textContent=css;document.head.append(st);

const main=$('main'),aside=$('main aside'),log=$('#log'),form=$('#sendF'),inp=$('#msgIn');
if(!main||!aside||!log||!form||!inp)return;

// teclado do celular: dá pra escrever com correção e o Enter vira "Enviar"
inp.setAttribute('enterkeyhint','send');inp.setAttribute('autocapitalize','sentences');inp.setAttribute('autocorrect','on');inp.setAttribute('spellcheck','true');

// ---------- gaveta acompanha o teclado (visualViewport) ----------
const root=document.documentElement;
function kb(){const vv=window.visualViewport;if(!vv)return;
  const k=Math.max(0,Math.round(innerHeight-vv.height-vv.offsetTop));
  root.style.setProperty('--cwkb',k+'px');root.style.setProperty('--cwvh',Math.round(vv.height)+'px');
  if(k>0&&document.activeElement===inp){log.scrollTop=log.scrollHeight}}
if(window.visualViewport){visualViewport.addEventListener('resize',kb);visualViewport.addEventListener('scroll',kb)}
addEventListener('resize',kb);kb();
inp.addEventListener('focus',()=>{setTimeout(kb,60);setTimeout(kb,350);setTimeout(()=>{log.scrollTop=log.scrollHeight},400)});
inp.addEventListener('blur',()=>setTimeout(kb,300));

// ---------- aberto / fechado ----------
const isOpen=()=>!main.classList.contains('nochat');
const close=()=>{inp.blur();if(W.setChat)W.setChat(false);else{const b=$('#chatMin');b&&b.click()}};
function sync(){const o=isOpen();body.classList.toggle('cwchatopen',o);if(o){toasts.textContent='';log.scrollTop=log.scrollHeight}else if(document.activeElement===inp)inp.blur()}
new MutationObserver(sync).observe(main,{attributes:true,attributeFilter:['class']});

// botão de fechar maior (✕) e arrastar a gaveta pra baixo fecha
const hd=aside.querySelector('.chathd'),minB=$('#chatMin');
const minTxt=()=>{if(minB)minB.textContent=body.classList.contains('cwtouch')?'✕':'–'};minTxt();try{MQ.addEventListener('change',minTxt)}catch(e){}
if(hd){let y0=null,pid=null;
  hd.addEventListener('pointerdown',e=>{if(!body.classList.contains('cwtouch')||e.target.closest('button'))return;y0=e.clientY;pid=e.pointerId;try{hd.setPointerCapture(pid)}catch(x){}});
  hd.addEventListener('pointermove',e=>{if(y0==null||e.pointerId!==pid)return;const dy=Math.max(0,e.clientY-y0);aside.style.transform=dy?`translateY(${dy}px)`:''});
  const end=e=>{if(y0==null||e.pointerId!==pid)return;const dy=e.clientY-y0;y0=null;aside.style.transform='';if(dy>70)close()};
  hd.addEventListener('pointerup',end);hd.addEventListener('pointercancel',end)}

// ---------- frases rápidas e emojis ----------
const FRASES=['👋 Salve, galera!','kkkkkkk','Bora?','Já volto','Tô indo aí','Valeu!','Boa!','☕ Partiu café','Alguém no PvP?','Fui, tchau!'];
const EMOJIS=['😂','👍','🔥','❤️','😎','🙏','😅','👀','🎉','💀','😭','🤝'];
const q=document.createElement('div');q.className='cwquick';q.setAttribute('aria-label','Mensagens rápidas');
const keep=e=>e.preventDefault();   // não tira o foco da caixa (o teclado não fecha)
for(const f of FRASES){const b=document.createElement('button');b.type='button';b.textContent=f;b.title='Enviar: '+f;
  b.addEventListener('pointerdown',keep);b.addEventListener('mousedown',keep);
  b.onclick=()=>{const sp=typeof window.speak==='function'?window.speak:W.speak;if(typeof sp==='function')sp(f);else{inp.value=f;form.requestSubmit?form.requestSubmit():form.dispatchEvent(new Event('submit',{cancelable:true}))}};q.append(b)}
q.append(document.createElement('i'));
for(const em of EMOJIS){const b=document.createElement('button');b.type='button';b.className='em';b.textContent=em;b.setAttribute('aria-label','Colocar '+em);
  b.addEventListener('pointerdown',keep);b.addEventListener('mousedown',keep);
  b.onclick=()=>insert(em+' ');q.append(b)}
aside.insertBefore(q,form);

function insert(t){const max=+inp.maxLength>0?+inp.maxLength:140;const s=inp.selectionStart??inp.value.length,e2=inp.selectionEnd??inp.value.length;
  let v=inp.value.slice(0,s)+t+inp.value.slice(e2);if(v.length>max)return;inp.value=v;const p=s+t.length;try{inp.setSelectionRange(p,p)}catch(x){}cnt()}

// tocar no nome de alguém no chat começa a resposta com @nome
log.addEventListener('click',e=>{const b=e.target.closest('.msg b');if(!b||!log.contains(b))return;const n=b.textContent.replace(/:\s*$/,'').trim();if(!n)return;
  const me=W.me&&W.me.n;if(me&&n===me)return;const tag='@'+n+' ';if(!inp.value.startsWith(tag))inp.value=tag+inp.value.replace(/^@\S+\s/,'');inp.focus();const p=inp.value.length;try{inp.setSelectionRange(p,p)}catch(x){}cnt()});

// contador de letras quando estiver chegando no limite
const c=document.createElement('span');c.className='cwcnt';c.setAttribute('aria-hidden','true');form.append(c);
function cnt(){const max=+inp.maxLength>0?+inp.maxLength:140,left=max-inp.value.length;c.textContent=left;c.classList.toggle('on',left<=30);c.classList.toggle('lim',left<=10)}
inp.addEventListener('input',cnt);

// enviar sem fechar o teclado
const sb=form.querySelector('button');if(sb){sb.addEventListener('pointerdown',e=>{if(document.activeElement===inp)e.preventDefault()});sb.addEventListener('mousedown',e=>{if(document.activeElement===inp)e.preventDefault()})}
form.addEventListener('submit',()=>setTimeout(()=>{cnt();log.scrollTop=log.scrollHeight},0));

// ---------- avisos rápidos com o chat fechado ----------
const toasts=document.createElement('div');toasts.id='cwToasts';toasts.setAttribute('aria-hidden','true');body.append(toasts);
const t0=Date.now();
new MutationObserver(ms=>{if(isOpen()||!body.classList.contains('cwtouch')||Date.now()-t0<4000)return;
  for(const m of ms)for(const n of m.addedNodes){if(!(n instanceof HTMLElement)||!n.classList.contains('msg')||n.classList.contains('sys'))continue;
    const t=document.createElement('div');t.className='t';const k=n.cloneNode(true);k.querySelectorAll('time').forEach(x=>x.remove());t.append(...k.childNodes);
    toasts.append(t);while(toasts.children.length>3)toasts.firstChild.remove();
    setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),450)},5500)}}).observe(log,{childList:true});

// tira o "(P)" (atalho de teclado) do botão de PvP no celular
const pv=$('#pvpChip');
if(pv)new MutationObserver(()=>{if(body.classList.contains('cwtouch')&&/\s\(P\)$/.test(pv.textContent))pv.textContent=pv.textContent.replace(/\s\(P\)$/,'')}).observe(pv,{childList:true,characterData:true,subtree:true});
if(pv&&body.classList.contains('cwtouch'))pv.textContent=pv.textContent.replace(/\s\(P\)$/,'');

sync();
})();
