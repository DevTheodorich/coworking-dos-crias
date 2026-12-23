/* ============================================================
   Menu de opções (tecla M ou Esc) + contador discreto de online
   Substitui a barra vermelha do topo: o canvas ocupa a tela toda.
   ============================================================ */
(function(){
const W=window.CWI;
const css=`
header{display:none!important}
.app{grid-template-rows:minmax(0,1fr)!important}
#cwOnl{position:fixed;top:14px;left:16px;z-index:40;font:600 11.5px/1 Nunito,system-ui,sans-serif;color:#e8eaf0;background:rgba(15,23,42,.35);padding:6px 10px;border-radius:999px;opacity:.55;transition:opacity .25s;pointer-events:auto;user-select:none;backdrop-filter:blur(4px)}
#cwOnl:hover{opacity:.95}#cwOnl .hd{cursor:pointer}#cwOnl ul{list-style:none;margin:7px 0 0;padding:6px 0 0;border-top:1px solid rgba(255,255,255,.12);max-height:42vh;overflow:auto;min-width:180px}#cwOnl.min ul{display:none}
#cwOnl li{display:flex;align-items:center;gap:8px;padding:3px 0;font-size:12px}#cwOnl li .n{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:190px}#cwOnl li .you{opacity:.6;font-size:10.5px}#cwOnl li .pg{font:700 11px ui-monospace,Menlo,monospace;opacity:.9}#cwOnl li .pg i{display:inline-block;width:6px;height:6px;border-radius:50%;margin-right:4px;vertical-align:1px}
#cwMenu .tvbar{position:static!important;display:flex!important;background:rgba(0,0,0,.25);opacity:1!important}
#cwChatB{position:fixed;right:16px;bottom:16px;z-index:40;display:none;background:rgba(24,24,28,.75);color:#fff;border:0;border-radius:22px;padding:9px 14px;font:800 13px Nunito,system-ui,sans-serif;cursor:pointer;backdrop-filter:blur(6px)}#cwChatB b{background:#e5484d;border-radius:999px;padding:1px 7px;margin-left:6px}
#cwOnl{border-radius:12px}#cwMenu .mbtn.on{outline:2px solid #ffcb3d;outline-offset:1px}#cwOnl .d{display:inline-block;width:7px;height:7px;border-radius:50%;background:#5be07a;margin-right:6px;vertical-align:1px}#cwOnl.off .d{background:#e3412b}
#cwMHint{position:fixed;top:12px;right:16px;z-index:40;font:600 12px Nunito,system-ui,sans-serif;color:#fff;background:rgba(24,24,28,.6);border:0;padding:6px 11px;border-radius:10px;cursor:pointer;backdrop-filter:blur(6px);opacity:.75}
#cwMHint:hover{opacity:1}#cwAdmStar{position:fixed;top:12px;z-index:40;font:600 14px/1 Nunito,system-ui,sans-serif;background:rgba(24,24,28,.6);border:0;padding:5px 9px;border-radius:10px;cursor:pointer;backdrop-filter:blur(6px);opacity:.85}#cwAdmStar:hover{opacity:1;background:rgba(60,48,10,.8)}#cwAdmStar[hidden]{display:none}.kc{display:inline-block;min-width:18px;padding:1px 5px;margin-right:5px;border-radius:5px;background:linear-gradient(#f4f4f6,#d9dbe2);color:#22242c;box-shadow:0 2px 0 #9a9caa,inset 0 -1px 0 #c3c5ce;font:800 11px/1.4 ui-monospace,Menlo,monospace;text-align:center}
#cwMenu{position:fixed;inset:0;z-index:80;display:none;align-items:center;justify-content:center;background:rgba(8,10,16,.35)}
#cwMenu.on{display:flex}
#cwMenu .mm{width:min(760px,94vw);max-height:86vh;display:flex;flex-direction:column;background:rgba(24,24,28,.82);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.1);border-radius:18px;color:#eef0f5;box-shadow:0 20px 60px rgba(0,0,0,.5);overflow:hidden}
#cwMenu .mh{display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid rgba(255,255,255,.08)}
#cwMenu .mh h2{margin:0;font-size:17px;flex:1}#cwMenu .mx{background:none;border:0;color:#fff;font-size:22px;cursor:pointer;opacity:.7}
#cwMenu .mt{display:flex;gap:4px;padding:8px 12px;flex-wrap:wrap;border-bottom:1px solid rgba(255,255,255,.06)}
#cwMenu .mt button{background:none;border:0;color:#cfd3dd;padding:7px 12px;border-radius:9px;cursor:pointer;font:600 13px Nunito,system-ui,sans-serif}
#cwMenu .mt button.on{background:rgba(255,203,61,.16);color:#ffcb3d}
#cwMenu .mb{padding:16px 18px;overflow:auto}
#cwMenu .mb section{display:none}#cwMenu .mb section.on{display:block}
#cwMenu .row{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 14px}
#cwMenu .hbtn,#cwMenu .mbtn{background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(255,255,255,.12);border-radius:10px;padding:8px 13px;font:600 13px Nunito,system-ui,sans-serif;cursor:pointer}.mbtn.on{background:#ffcb3d;color:#1b1b22;border-color:#ffcb3d}
#cwMenu .hbtn:hover,#cwMenu .mbtn:hover{border-color:#ffcb3d}
#cwMenu h3{font-size:13px;margin:12px 0 4px;color:#ffcb3d;text-transform:uppercase;letter-spacing:.04em}
#cwMenu label.f{display:block;font-size:13px;margin:8px 0 3px;opacity:.85}
#cwMenu select,#cwMenu input[type=text],#cwMenu input[type=url],#cwMenu textarea{width:100%;box-sizing:border-box;background:rgba(0,0,0,.3);color:#fff;border:1px solid rgba(255,255,255,.15);border-radius:9px;padding:8px 10px;font:14px Nunito,system-ui,sans-serif}
#cwMenu .mnote{font-size:12.5px;opacity:.75;margin:4px 0 10px}
#cwMenu .pl{display:flex;align-items:center;gap:10px;padding:7px 4px;border-bottom:1px solid rgba(255,255,255,.06)}#cwMenu .pl span{flex:1}
#cwMenu .tg2{display:flex;align-items:center;gap:10px;margin:8px 0}#cwMenu .tg2 input{width:18px;height:18px;accent-color:#ffcb3d}
#cwMenu .wxw{position:relative;display:inline-block}#cwMenu .wxmenu{left:0;right:auto}
#cwMenu .chip{background:rgba(255,255,255,.08);padding:6px 10px;border-radius:999px;font-size:12px}
#cwMenu kbd{background:#f1f2f5;color:#1d1f27;border-radius:5px;padding:1px 6px;font:700 11px ui-monospace,monospace;box-shadow:0 2px 0 #9a9caa}
#cwMenu table.sc td{padding:4px 10px 4px 0;font-size:13px}
`;
const st=document.createElement('style');st.textContent=css;document.head.append(st);

const $=s=>document.querySelector(s);
const onl=document.createElement('div');onl.id='cwOnl';onl.innerHTML='<div class="hd" title="Clique pra mostrar/esconder a lista"><span class="d"></span><span id="cwOnlT">… online</span></div><ul id="cwOnlL" aria-label="Quem está online"></ul>';document.body.append(onl);
try{if(localStorage.getItem('cw.onlMin')==='1')onl.classList.add('min')}catch(e){}
onl.querySelector('.hd').onclick=()=>{onl.classList.toggle('min');try{localStorage.setItem('cw.onlMin',onl.classList.contains('min')?'1':'0')}catch(e){}};
// chat fechado: bolinha com mensagens novas pra reabrir
const chB=document.createElement('button');chB.id='cwChatB';chB.type='button';document.body.append(chB);chB.onclick=()=>{W.setChat(true)};
const mh=document.createElement('button');mh.id='cwMHint';mh.type='button';mh.innerHTML='<span class="kc">M</span>Menu';document.body.append(mh);
// estrela do admin, do lado do Menu (só aparece pra admin)
const star=document.createElement('button');star.id='cwAdmStar';star.type='button';star.textContent='⭐';star.title='Painel do admin';star.setAttribute('aria-label','Painel do admin');star.hidden=true;document.body.append(star);
star.onclick=()=>{star.blur();W.openAdm&&W.openAdm()};
const starUpd=()=>{const ab=document.getElementById('admBtn');star.hidden=!ab||ab.hidden;star.style.right=(16+mh.offsetWidth+8)+'px'};setInterval(starUpd,1000);setTimeout(starUpd,300);

const TABS=[['geral','Geral'],['audio','Áudio e voz'],['telas','TVs e telas'],['chat','Chat'],['perfil','Perfil e câmera'],['graf','Gráficos'],['sobre','Sobre e atalhos']];
const M=document.createElement('div');M.id='cwMenu';M.setAttribute('role','dialog');M.setAttribute('aria-label','Menu de opções');
M.innerHTML=`<div class="mm"><div class="mh"><h2>Menu</h2><button class="mx" aria-label="Fechar">×</button></div><div class="mt">${TABS.map(([k,n])=>`<button data-k="${k}">${n}</button>`).join('')}</div><div class="mb">${TABS.map(([k])=>`<section data-k="${k}"></section>`).join('')}</div></div>`;
document.body.append(M);
const sec=k=>M.querySelector(`section[data-k="${k}"]`);
window.cwMenuSec=sec;
const tab=k=>{M.querySelectorAll('.mt button').forEach(b=>b.classList.toggle('on',b.dataset.k===k));M.querySelectorAll('.mb section').forEach(s=>s.classList.toggle('on',s.dataset.k===k));window.dispatchEvent(new CustomEvent('cw-menu-tab',{detail:k}))};
M.querySelectorAll('.mt button').forEach(b=>b.onclick=()=>tab(b.dataset.k));
const open=k=>{M.classList.add('on');tab(k||M.dataset.last||'geral');window.dispatchEvent(new Event('cw-menu-open'))};
const close=()=>{M.classList.remove('on');const t=M.querySelector('.mt button.on');if(t)M.dataset.last=t.dataset.k};
window.cwMenu={open,close,isOpen:()=>M.classList.contains('on'),tab};
M.querySelector('.mx').onclick=close;
// botões que abrem janela (perfil, personagem, admin, coleção, tela cheia…) fecham o menu antes
const WIN=new Set(['cvBtn','editBtn','admBtn','dexBtn','fpBtn','logoutBtn','cwShowOnb']);
M.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!M.contains(b))return;if(WIN.has(b.id)||(b.closest('#tvWatch')))setTimeout(close,0)},true);M.addEventListener('click',e=>{if(e.target===M)close()});mh.onclick=()=>open();

// ---------- Geral: os botões que ficavam na barra vermelha vêm pra cá ----------
const g=sec('geral');
g.innerHTML='<h3>Status</h3><div class="row" id="cwStRow"></div><h3>Mundo</h3><div class="row" id="cwWorldRow"></div><h3>Conta</h3><div class="row" id="cwAccRow"></div>';
const mv=(id,dst)=>{const e=document.getElementById(id);if(e&&e.parentNode!==dst)dst.append(e)};
function adopt(){const H=$('header');if(!H)return;
  mv('status',$('#cwStRow'));
  const wx=document.querySelector('header .wxw');if(wx)$('#cwWorldRow').append(wx);
  mv('chatBtn',$('#cwChatRow'));const pv=document.getElementById('pvpBtn');if(pv)pv.hidden=true;
  const tb=document.getElementById('tvbar'),stg=document.getElementById('stage');if(tb&&stg){const watching=stg.classList.contains('watching');const dst=watching?stg:$('#cwTvRow');if(tb.parentNode!==dst)dst.append(tb)}
  ['admBtn','dexBtn','logoutBtn'].forEach(id=>mv(id,$('#cwAccRow')));
  mv('voiceBtn',$('#cwAudRow'));['cvBtn','editBtn','fpBtn'].forEach(id=>mv(id,$('#cwPerfRow')));}
// ---------- Áudio ----------
const a=sec('audio');
a.innerHTML=`<h3>Voz por proximidade</h3><div class="row" id="cwAudRow"></div>
<label class="f" for="cwMic">Microfone (entrada)</label><select id="cwMic"></select>
<label class="f" for="cwOut">Saída de som (alto-falante / fone)</label><select id="cwOut"></select>
<p class="mnote" id="cwDevNote">Os nomes dos aparelhos aparecem depois que você permite o microfone uma vez.</p>
<label class="f" for="cwVolG">Volume das vozes</label><input type="range" id="cwVolG" min="0" max="150" style="width:100%;accent-color:#ffcb3d">
<h3>Silenciar pessoas (só pra você)</h3><p class="mnote">Silenciar aqui não tira o som da pessoa pra mais ninguém.</p><div id="cwMuteList"></div>`;
{const w=document.createElement('div');w.innerHTML='<h3>Sons da interface</h3><label class="f" style="display:flex;gap:8px;align-items:center;cursor:pointer"><input type="checkbox" id="cwUiSnd"> Fazer um "plim" baixinho quando clicar nos botões</label>';a.append(w);const cb=w.querySelector('#cwUiSnd');try{cb.checked=localStorage.getItem('cw.uisnd')!=='0'}catch(e){cb.checked=true}cb.onchange=()=>{try{localStorage.setItem('cw.uisnd',cb.checked?'1':'0')}catch(e){}if(cb.checked&&window.cwPlim)cwPlim(700)}}
async function devs(){let L=[];try{L=await navigator.mediaDevices.enumerateDevices()}catch(e){}
  const fill=(sel,kind,key)=>{const cur=localStorage.getItem(key)||'';sel.textContent='';const d=document.createElement('option');d.value='';d.textContent='Padrão do sistema';sel.append(d);
    L.filter(x=>x.kind===kind).forEach((x,i)=>{const o=document.createElement('option');o.value=x.deviceId;o.textContent=x.label||((kind==='audioinput'?'Microfone ':'Saída ')+(i+1));if(x.deviceId===cur)o.selected=true;sel.append(o)})};
  fill($('#cwMic'),'audioinput','cw.micId');fill($('#cwOut'),'audiooutput','cw.outId');
  const named=L.some(x=>x.label);$('#cwDevNote').style.display=named?'none':'';
  if(!L.some(x=>x.kind==='audiooutput')){$('#cwOut').disabled=true;$('#cwOut').title='Seu navegador não deixa escolher a saída por aqui'}}
$('#cwMic').onchange=async e=>{const v=await window.cwVoiceReady;const ok=v&&await v.setMic(e.target.value);if(ok===false)alert('Não consegui usar esse microfone.')};
$('#cwOut').onchange=async e=>{const v=await window.cwVoiceReady;const ok=v&&await v.setOut(e.target.value);if(ok===false)alert('Seu navegador não deixou trocar a saída de som.')};
try{navigator.mediaDevices.addEventListener('devicechange',devs)}catch(e){}
$('#cwVolG').oninput=e=>{const s=document.getElementById('vVol');if(s){s.value=e.target.value;s.dispatchEvent(new Event('input'))}else{try{localStorage.setItem('cw.vVol',JSON.stringify(+e.target.value))}catch(x){}}};
function muteList(){const box=$('#cwMuteList');box.textContent='';let L={};L=W.vList||{};
  const me=window.cwUid;const ks=Object.keys(L).filter(k=>k!==me);
  if(!ks.length){box.innerHTML='<p class="mnote">Ninguém na voz agora.</p>';return}
  for(const k of ks){const r=document.createElement('div');r.className='pl';const s=document.createElement('span');s.textContent=L[k].n||'Alguém';const b=document.createElement('button');b.className='mbtn';
    const VM=W.VMUTE;const m=VM.has(k);b.textContent=m?'🔇 Silenciado':'🔊 Ouvindo';b.onclick=()=>{if(VM.has(k))VM.delete(k);else VM.add(k);W.store.set('cw.vmute',[...VM]);W.renderPeople();muteList()};r.append(s,b);box.append(r)}}
// ---------- TVs e telas ----------
const tv=sec('telas');tv.innerHTML='<h3>Som das TVs e tela cheia</h3><div id="cwTvRow"></div><p class="mnote">O volume e o mudo valem só pra você. "Tela cheia" abre a TV que estiver passando alguma coisa.</p>';
// ---------- Chat ----------
const ch=sec('chat');ch.innerHTML=`<h3>Chat da sala</h3><label class="tg2"><input type="checkbox" id="cwChatOn"> Mostrar o chat na lateral</label><label class="tg2"><input type="checkbox" id="cwSemR"> Modo sem restrição: mostrar palavrões do jeito que foram escritos</label><p class="mnote">Desligado, palavrão aparece como ★★★★ (no chat, nos balões e nas mensagens privadas). Vale só pra você. Ofensa racista ou xenofóbica nunca passa: dá prisão na Sala de Custódia. <a href="#" id="cwRegras">Ver as regras da casa</a></p>
<p class="mnote">Com o chat escondido, as mensagens continuam chegando: aparece uma bolinha no canto com quantas são novas. Aperte <kbd>Enter</kbd> pra abrir e escrever.</p><div class="row" id="cwChatRow" hidden></div>`;
$('#cwChatOn').onchange=e=>{W.setChat(e.target.checked)};
$('#cwSemR').onchange=e=>{window.cwMod&&cwMod.setSem(e.target.checked)};$('#cwRegras').onclick=e=>{e.preventDefault();close();window.cwOnboarding&&window.cwOnboarding(true)};
// ---------- Perfil e câmera ----------
const pf=sec('perfil');pf.innerHTML='<h3>Perfil e personagem</h3><div class="row" id="cwPerfRow"></div><p class="mnote" id="cwCamNote"></p>';
// ---------- Gráficos ----------
const gf=sec('graf');gf.innerHTML='<h3>Qualidade</h3><div class="row"><button class="mbtn" id="cwGfxA">Alto (sombras, oclusão, antisserrilhado)</button><button class="mbtn" id="cwGfxL">Leve (pra PC mais fraco)</button><button class="mbtn" id="cwGfxM">Super leve (celular ou PC bem fraco)</button></div><p class="mnote" id="cwGfxN"></p><p class="mnote">Super leve: sem sombras e sem efeitos, imagem um pouco menos nítida e no máximo 30 quadros por segundo. Fica bem mais leve e esquenta menos o aparelho.</p>';
const gfxN=()=>{const G=W.GFX,n={alto:'alto',leve:'leve',min:'super leve'};$('#cwGfxN').textContent='Agora: '+(n[G&&G.q]||'alto');for(const [id,q] of [['cwGfxA','alto'],['cwGfxL','leve'],['cwGfxM','min']])$('#'+id).classList.toggle('on',!!G&&G.q===q)};
$('#cwGfxA').onclick=()=>{W.gfxSet('alto',true);gfxN()};$('#cwGfxL').onclick=()=>{W.gfxSet('leve',true);gfxN()};$('#cwGfxM').onclick=()=>{W.gfxSet('min',true);gfxN()};
// personagens pixelados
{const d=document.createElement('div');d.innerHTML='<h3>Pixel art</h3><label class="tg2"><input type="checkbox" id="cwPixOn"> Desenhar o jogo inteiro em pixel art</label><div class="row" id="cwPixK"></div><p class="mnote">Tamanho do pixel: quanto maior, mais retrô (e mais leve pro computador).</p>';gf.append(d);
 const sync=()=>{const P=window.cwPix&&window.cwPix.get();if(!P)return;$('#cwPixOn').checked=P.on;[...$('#cwPixK').children].forEach(b=>b.classList.toggle('on',+b.dataset.k===P.k))};
 [[2,'Fino'],[3,'Médio'],[4,'Grosso'],[5,'Bem retrô']].forEach(([k,l])=>{const b=document.createElement('button');b.className='mbtn';b.dataset.k=k;b.textContent=l;b.onclick=()=>{window.cwPix.set(null,k);sync()};$('#cwPixK').append(b)});
 $('#cwPixOn').onchange=e=>{window.cwPix.set(e.target.checked);sync()};window.addEventListener('cw-menu-open',sync);setTimeout(sync,1500)}
// ---------- Sobre e atalhos ----------
const sb=sec('sobre');sb.innerHTML=`<h3>O que é o Coworking dos crias</h3><div id="cwAbout"></div><div class="row"><button class="mbtn" id="cwShowOnb">Ver as regras da casa</button></div>
<h3>Atalhos</h3><table class="sc"><tr><td><kbd>WASD</kbd>/<kbd>setas</kbd></td><td>Andar</td></tr><tr><td><kbd>E</kbd></td><td>Interagir / sentar</td></tr><tr><td><kbd>Enter</kbd></td><td>Conversar no chat</td></tr>
<tr><td><kbd>V</kbd></td><td>1ª / 3ª pessoa (travado em 1ª na área secreta)</td></tr><tr><td><kbd>N</kbd></td><td>Mutar / desmutar o microfone (com a voz ligada)</td></tr><tr><td><kbd>G</kbd></td><td>Gestos do boneco (comemorar, pular, provocar, deitar...)</td></tr><tr><td><kbd>P</kbd></td><td>Liga / desliga o seu PvP (só quem ligou atira e leva tiro; 1/2/3 trocam de arma, R recarrega)</td></tr><tr><td><kbd>M</kbd> / <kbd>Esc</kbd></td><td>Abrir e fechar este menu</td></tr><tr><td><kbd>N</kbd></td><td>Mutar / desmutar seu microfone</td></tr>
<tr><td><kbd>T</kbd></td><td>Veículo equipado (subir / descer)</td></tr><tr><td>Roda do mouse, <kbd>+</kbd>/<kbd>−</kbd></td><td>Zoom</td></tr><tr><td>Clique num jogador</td><td>Perfil, conexão, mensagem e duelo</td></tr></table>`;
$('#cwShowOnb').onclick=()=>{close();window.cwOnboarding&&window.cwOnboarding(true)};

window.addEventListener('cw-menu-open',()=>{adopt();$('#cwChatOn').checked=!W.chatOff;$('#cwSemR').checked=!!(window.cwMod&&cwMod.semRestr());devs();muteList();gfxN();const v=document.getElementById('vVol');if(v)$('#cwVolG').value=v.value;
  const lock=window.cwFPLock&&window.cwFPLock();$('#cwCamNote').textContent=lock?'Você está na área secreta: a câmera fica travada em 1ª pessoa até voltar pro andar de cima.':'Tecla V alterna entre 1ª e 3ª pessoa.'});
setInterval(adopt,1500);adopt();

// teclas: M ou Esc abrem/fecham (Esc só abre quando nada mais está aberto)
addEventListener('keydown',e=>{const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable))return;
  if(e.key==='m'||e.key==='M'){e.preventDefault();e.stopImmediatePropagation();M.classList.contains('on')?close():open();return}
  if(e.key==='Escape'){if(M.classList.contains('on')){e.preventDefault();e.stopImmediatePropagation();close();return}
    const busyUI=[...document.querySelectorAll('.ov.on,.dlg.on,#dlg:not([hidden]),.btl.on,#cwCtx.on,#cwRack.on,#cwDM.on,.card.on,#joinOv.on,#cvOv.on')].some(x=>x.offsetParent!==null);
    const inMini=!!W.mini||!!(window.cwDeco&&window.cwDeco.state.on);
    if(!busyUI&&!inMini&&!document.fullscreenElement&&!document.pointerLockElement){e.preventDefault();open()}}},true);

// contador de online (jogadores / vagas liberadas pelo rack)
const pgCol=ms=>ms<0?'#8a90a6':ms<100?'#5be07a':ms<250?'#ffcb3d':'#e5484d';
let lastL='';
setInterval(()=>{const O=W.others;const L=[];if(W.me)L.push({n:W.me.n,pg:window.cwMyPing==null?-1:window.cwMyPing,you:1,u:window.cwUid});
  if(O)for(const [k,o] of O.entries())if(o&&o.n)L.push({n:o.n,pg:o.pg==null?-1:o.pg,u:k});
  const n=L.length,cap=window.cwCap?window.cwCap():0;
  $('#cwOnlT').textContent=cap?`${n}/${cap} online`:`${n} online`;onl.classList.toggle('off',!!cap&&n>cap);
  const html=L.map(p=>`<li><span class="n"></span><span class="pg"><i style="background:${pgCol(p.pg)}"></i>${p.pg<0?'…':p.pg+' ms'}</span></li>`).join('');
  const key=JSON.stringify(L);if(key!==lastL){lastL=key;const ul=$('#cwOnlL');ul.innerHTML=html;[...ul.children].forEach((li,i)=>{const s=li.querySelector('.n');s.textContent=L[i].n;if(L[i].you){const y=document.createElement('span');y.className='you';y.textContent=' (você)';s.append(y)}})}
  // bolinha do chat fechado
  const off=!!W.chatOff,un=W.unread|0;chB.style.display=off?'block':'none';chB.innerHTML='💬 Chat'+(un?`<b>${un>99?'99+':un}</b>`:'');
  const cb=document.getElementById('cwChatOn');if(cb&&document.activeElement!==cb)cb.checked=!off},1000);
})();
