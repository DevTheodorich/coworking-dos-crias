/* ============================================================
   Amigos e mensagens privadas.
   Firebase (Realtime Database):
     amigos/<eu>/<outro>   {n,at}        minha lista de amigos (só eu leio/escrevo)
     pedidos/<para>/<de>   {n,at}        pedido de amizade
     aceitos/<para>/<de>   {n,at}        "aceitei seu pedido" (quem pediu completa a amizade do lado dele)
     dm/<uidA_uidB>/<id>   {f,n,t,at}    mensagens da conversa (uids em ordem alfabética)
     dmi/<eu>/<outro>      {n,t,at,un}   lista de conversas com a última mensagem e se tem coisa nova
   ============================================================ */
(function(){
const W=window.CWI;if(!W||!window.firebase)return;
const $=s=>document.querySelector(s),mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const S={amigos:{},pedidos:{},enviados:{},dmi:{},open:null,tab:'conversas',offThread:null,thread:[],ok:true};
let rt=null,uid=null;
const myName=()=>String(W.me&&W.me.n||'Alguém').slice(0,24);
const pairOf=(a,b)=>a<b?a+'_'+b:b+'_'+a;
const nameOf=o=>{const x=W.others&&W.others.get(o);return String(x&&x.n||S.amigos[o]?.n||S.dmi[o]?.n||S.pedidos[o]?.n||'Alguém').slice(0,24)};
const online=o=>!!(W.others&&W.others.get(o));
const fail=e=>{console.warn('social',e);S.ok=false;toast('⚠️ Não deu pra salvar. As regras novas do Firebase (amigos e mensagens) ainda não foram publicadas.')};

/* ---------- estilo ---------- */
const st=mk('style');st.textContent=`
#socOv .card{width:min(860px,100%);padding:0;background:#20222e;color:#eef0f6;border-color:#11121a;overflow:hidden}
.soc{display:grid;grid-template-columns:260px minmax(0,1fr);height:min(560px,calc(100dvh - 80px))}
.soc-l{border-right:2px solid #2f3242;display:flex;flex-direction:column;min-height:0}
.soc-tabs{display:flex;gap:4px;padding:12px 12px 8px}
.soc-tabs button{flex:1;background:#2b2e3d;color:#cfd2e0;border:0;border-radius:9px;padding:7px 4px;font:800 12px Nunito,system-ui,sans-serif;cursor:pointer;position:relative}
.soc-tabs button.on{background:#ffcb3d;color:#1b1b22}
.soc-tabs b{position:absolute;top:-6px;right:-4px;background:#e5484d;color:#fff;border-radius:99px;font-size:10px;padding:1px 5px}
.soc-list{overflow:auto;padding:4px 8px 12px;display:flex;flex-direction:column;gap:4px}
.soc-it{display:flex;align-items:center;gap:9px;background:none;border:0;color:inherit;text-align:left;padding:8px;border-radius:10px;cursor:pointer;font:600 14px Nunito,system-ui,sans-serif;width:100%}
.soc-it:hover,.soc-it:focus-visible,.soc-it.on{background:#2b2e3d}
.soc-it i{width:9px;height:9px;border-radius:50%;background:#555a70;flex:none}.soc-it i.on{background:#3ddc84}
.soc-it span{flex:1;min-width:0}.soc-it small{display:block;color:#9da1b5;font-weight:600;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.soc-it em{background:#e5484d;color:#fff;border-radius:99px;font:800 11px Nunito,system-ui;padding:2px 6px;font-style:normal}
.soc-req{display:flex;gap:6px;padding:0 8px 8px 26px}.soc-req button{flex:1}
.soc-empty{color:#9da1b5;font-size:13px;padding:10px;line-height:1.4}
.soc-r{display:flex;flex-direction:column;min-height:0}
.soc-hd{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:2px solid #2f3242}
.soc-hd b{flex:1;font:800 16px Nunito,system-ui,sans-serif}.soc-hd small{color:#9da1b5}
.soc-btn{background:#2b2e3d;color:#fff;border:0;border-radius:9px;padding:7px 11px;font:800 13px Nunito,system-ui,sans-serif;cursor:pointer}
.soc-btn.go{background:#ffcb3d;color:#1b1b22}.soc-btn.red{background:#5a2a2e}
.soc-btn:hover,.soc-btn:focus-visible{filter:brightness(1.15)}
.soc-msgs{flex:1;overflow:auto;padding:12px 14px;display:flex;flex-direction:column;gap:6px}
.soc-m{max-width:78%;background:#2b2e3d;border-radius:14px 14px 14px 4px;padding:7px 11px;font-size:14px;line-height:1.35;overflow-wrap:anywhere;align-self:flex-start}
.soc-m.me{align-self:flex-end;background:#3a4a8a;border-radius:14px 14px 4px 14px}
.soc-m time{display:block;font-size:11px;color:#b9bdd0;margin-top:2px;text-align:right}
.soc-f{display:flex;gap:8px;padding:10px 12px;border-top:2px solid #2f3242}
.soc-f{align-items:center}#socOv .soc-f input{flex:1 1 auto;width:auto;min-width:0;height:auto;margin:0;background:#14151f;border:2px solid #34374f;border-radius:999px;padding:9px 14px;font-size:15px;color:#fff}
.soc-f input:focus{outline:none;border-color:#ffcb3d}
#socOv .soc-f .soc-btn{flex:none;width:auto;padding:9px 16px;font-size:14px;margin:0}
@media (max-width:700px){.soc{grid-template-columns:1fr}.soc.chat .soc-l{display:none}.soc:not(.chat) .soc-r{display:none}}
#socToast{position:fixed;left:50%;top:60px;transform:translateX(-50%);z-index:9998;display:flex;flex-direction:column;gap:8px;align-items:center;pointer-events:none}
#socToast > div{pointer-events:auto;background:rgba(32,34,46,.95);color:#f3efe6;border:2px solid #ffcb3d;border-radius:12px;padding:9px 12px;font:700 14px Nunito,system-ui,sans-serif;display:flex;gap:10px;align-items:center;max-width:min(440px,92vw);box-shadow:0 8px 24px #0008;cursor:pointer}
.cwchip .soccnt{background:#e5484d;color:#fff;border-radius:99px;padding:0 6px;margin-left:6px;font-size:11px}`;
document.head.append(st);

/* ---------- painel ---------- */
const ov=mk('div','ov');ov.id='socOv';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Amigos e mensagens');
ov.innerHTML=`<div class="card" style="position:relative"><div class="soc" id="socBox">
  <div class="soc-l"><div class="soc-tabs" id="socTabs"><button data-t="conversas">Conversas</button><button data-t="amigos">Amigos</button><button data-t="pedidos">Pedidos</button></div><div class="soc-list" id="socList"></div></div>
  <div class="soc-r" id="socR"></div></div></div>`;
document.body.append(ov);
const toastBox=mk('div');toastBox.id='socToast';toastBox.setAttribute('aria-live','polite');document.body.append(toastBox);
function toast(text,onClick){const d=mk('div');d.textContent=text;if(onClick)d.onclick=()=>{d.remove();onClick()};toastBox.append(d);setTimeout(()=>d.remove(),6000)}
new MutationObserver(()=>{if(!ov.classList.contains('on')){W.busy=false;S.open=null;stopThread()}}).observe(ov,{attributes:true,attributeFilter:['class']});
ov.addEventListener('click',e=>{if(e.target===ov)close()});
$('#socTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.tab=b.dataset.t;renderList()});
function close(){ov.classList.remove('on')}
function openPanel(tab){if(tab)S.tab=tab;W.busy=true;W.held=[];try{W.fpKeys.clear()}catch(e){}if(document.pointerLockElement)document.exitPointerLock();ov.classList.add('on');renderList();if(!S.open)renderRight()}

const unreadN=()=>Object.values(S.dmi).filter(v=>v&&v.un).length;
const pedN=()=>Object.keys(S.pedidos).length;
function renderBadges(){const n=unreadN(),p=pedN();
  document.querySelectorAll('#socTabs button').forEach(b=>{b.classList.toggle('on',b.dataset.t===S.tab);b.querySelector('b')?.remove();const k=b.dataset.t==='conversas'?n:b.dataset.t==='pedidos'?p:0;if(k){b.append(mk('b','',String(k)))}});
  const ch=$('#socChip');if(ch){ch.textContent='👥 Amigos';if(n+p){ch.append(mk('span','soccnt',String(n+p)))}}}
function item(o,sub,extra){const b=mk('button','soc-it'+(S.open===o?' on':''));b.type='button';const i=mk('i',online(o)?'on':'');i.title=online(o)?'online':'offline';const sp=mk('span','',nameOf(o));if(sub)sp.append(mk('small','',sub));b.append(i,sp);if(extra)b.append(extra);return b}
function renderList(){renderBadges();const L=$('#socList');L.textContent='';
  if(S.tab==='conversas'){const ks=Object.keys(S.dmi).sort((a,b)=>(S.dmi[b].at||0)-(S.dmi[a].at||0));
    if(!ks.length)L.append(mk('p','soc-empty','Nenhuma conversa ainda. Clique em alguém no jogo (ou na lista de online) e escolha "Mensagem privada".'));
    for(const o of ks){const v=S.dmi[o];const b=item(o,window.cwMod?cwMod.show(v.t||''):v.t,v.un?mk('em','','nova'):null);b.onclick=()=>openChat(o);L.append(b)}}
  else if(S.tab==='amigos'){const ks=Object.keys(S.amigos).sort((a,b)=>(online(b)-online(a))||nameOf(a).localeCompare(nameOf(b)));
    if(!ks.length)L.append(mk('p','soc-empty','Você ainda não adicionou ninguém. Abra o perfil de alguém e clique em "Adicionar amigo".'));
    for(const o of ks){const b=item(o,online(o)?'online agora':'offline');b.onclick=()=>openChat(o);L.append(b)}}
  else{const ks=Object.keys(S.pedidos);
    if(!ks.length)L.append(mk('p','soc-empty','Nenhum pedido de amizade.'));
    for(const o of ks){const b=item(o,'quer ser seu amigo');b.onclick=()=>W.cvOpen&&(close(),W.cvOpen(o));const r=mk('div','soc-req');const a=mk('button','soc-btn go','Aceitar'),n=mk('button','soc-btn','Recusar');a.onclick=()=>accept(o);n.onclick=()=>decline(o);r.append(a,n);L.append(b,r)}}}
function renderRight(){const R=$('#socR');R.textContent='';$('#socBox').classList.toggle('chat',!!S.open);
  if(!S.open){const hd=mk('div','soc-hd');hd.append(mk('b','','Amigos e mensagens'));const x=mk('button','soc-btn','Fechar');x.onclick=close;hd.append(x);R.append(hd);
    R.append(mk('p','soc-empty','Escolha uma conversa ou um amigo na lista. Pra falar com alguém novo, clique no boneco da pessoa (ou no nome dela na lista de online) e escolha "Mensagem privada".'));return}
  const o=S.open,hd=mk('div','soc-hd'),bk=mk('button','soc-btn','←');bk.title='Voltar pra lista';bk.setAttribute('aria-label','Voltar pra lista');bk.onclick=()=>{S.open=null;stopThread();renderList();renderRight()};
  const nm=mk('b','',nameOf(o));nm.append(mk('small','',online(o)?'  · online':'  · offline'));const pf=mk('button','soc-btn','Perfil');pf.onclick=()=>{close();W.cvOpen&&W.cvOpen(o)};const x=mk('button','soc-btn','Fechar');x.onclick=close;hd.append(bk,nm,pf,x);
  const ms=mk('div','soc-msgs');ms.id='socMsgs';ms.setAttribute('aria-live','polite');
  const f=mk('form','soc-f');const inp=mk('input');inp.maxLength=500;inp.placeholder='Mensagem privada pra '+nameOf(o)+'…';inp.autocomplete='off';inp.setAttribute('aria-label','Mensagem privada');const sb=mk('button','soc-btn go','Enviar');f.append(inp,sb);
  f.onsubmit=e=>{e.preventDefault();const t=inp.value.trim();if(!t)return;inp.value='';send(o,t)};
  R.append(hd,ms,f);renderThread();setTimeout(()=>inp.focus(),50)}
function renderThread(){const ms=$('#socMsgs');if(!ms)return;ms.textContent='';
  if(!S.thread.length)ms.append(mk('p','soc-empty','Ninguém mais vê essa conversa, só vocês dois. Manda um oi!'));
  const sh=x=>window.cwMod?cwMod.show(x):x;
  for(const m of S.thread){const d=mk('div','soc-m'+(m.f===uid?' me':''),sh(m.t));const tm=mk('time');const dt=new Date(m.at);tm.textContent=dt.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})+' '+String(dt.getHours()).padStart(2,'0')+':'+String(dt.getMinutes()).padStart(2,'0');d.append(tm);ms.append(d)}
  ms.scrollTop=ms.scrollHeight}

/* ---------- conversa ---------- */
function stopThread(){if(S.offThread){S.offThread();S.offThread=null}S.thread=[]}
function openChat(o){if(!uid)return;openPanel('conversas');S.open=o;stopThread();
  const q=rt.ref('dm/'+pairOf(uid,o)).orderByChild('at').limitToLast(100);const f=s=>{const a=[];s.forEach(c=>{const v=c.val();if(v&&v.t)a.push(v)});S.thread=a;renderThread()};
  q.on('value',f,()=>{});S.offThread=()=>q.off('value',f);
  if(S.dmi[o]&&S.dmi[o].un)rt.ref('dmi/'+uid+'/'+o+'/un').set(false).catch(()=>{});
  renderList();renderRight()}
function send(o,t){if(window.cwJailed&&cwJailed()){toast('🔒 Na Sala de Custódia não dá pra mandar mensagem privada.');return}
  if(window.cwMod&&cwMod.hate(t)){close();W.custJail&&W.custJail(t);return}   // ofensa racista/xenofóbica também prende na mensagem privada
  const at=Date.now(),n=myName(),prev=t.slice(0,80);
  rt.ref('dm/'+pairOf(uid,o)).push({f:uid,n,t,at}).then(()=>Promise.all([
    rt.ref('dmi/'+uid+'/'+o).set({n:nameOf(o),t:'Você: '+prev.slice(0,74),at,un:false}),
    rt.ref('dmi/'+o+'/'+uid).set({n,t:prev,at,un:true})])).catch(fail)}

/* ---------- amizade ---------- */
function addFriend(o){if(!uid||o===uid)return Promise.resolve();
  if(S.pedidos[o])return accept(o);
  const n=myName();return Promise.all([rt.ref('pedidos/'+o+'/'+uid).set({n,at:Date.now()}),rt.ref('amigos/'+uid+'/'+o).set({n:nameOf(o),at:Date.now(),p:true})])
    .then(()=>{toast('Pedido de amizade enviado pra '+nameOf(o)+'.')}).catch(fail)}
function accept(o){const n=myName(),on=nameOf(o);return Promise.all([rt.ref('amigos/'+uid+'/'+o).set({n:on,at:Date.now()}),rt.ref('aceitos/'+o+'/'+uid).set({n,at:Date.now()}),rt.ref('pedidos/'+uid+'/'+o).remove()])
  .then(()=>toast('Agora você e '+on+' são amigos!')).catch(fail)}
function decline(o){rt.ref('pedidos/'+uid+'/'+o).remove().catch(fail)}
function unfriend(o){return Promise.all([rt.ref('amigos/'+uid+'/'+o).remove(),rt.ref('pedidos/'+o+'/'+uid).remove().catch(()=>{})]).catch(fail)}
// estado pro cartão de perfil: 'eu' | 'amigo' | 'enviado' | 'recebido' | 'nada'
function rel(o){if(o===uid)return 'eu';const a=S.amigos[o];if(a&&!a.p)return 'amigo';if(S.pedidos[o])return 'recebido';if(a&&a.p)return 'enviado';return 'nada'}

/* ---------- escuta o Firebase ---------- */
function start(){uid=window.cwUid;rt=firebase.database();if(!uid)return;
  rt.ref('amigos/'+uid).on('value',s=>{S.amigos=s.val()||{};renderAll()},()=>{});
  let firstPed=true;rt.ref('pedidos/'+uid).on('value',s=>{const v=s.val()||{};if(!firstPed)for(const k of Object.keys(v))if(!S.pedidos[k]){if(S.amigos[k]&&!S.amigos[k].p){accept(k);continue}toast('👋 '+String(v[k].n||'Alguém').slice(0,24)+' quer ser seu amigo. Clique pra ver.',()=>openPanel('pedidos'))}
    firstPed=false;S.pedidos=v;renderAll()},()=>{});
  rt.ref('aceitos/'+uid).on('child_added',s=>{const o=s.key,v=s.val()||{};rt.ref('amigos/'+uid+'/'+o).set({n:String(v.n||'Alguém').slice(0,24),at:Date.now()}).then(()=>s.ref.remove()).catch(()=>{});toast('🎉 '+String(v.n||'Alguém').slice(0,24)+' aceitou seu pedido de amizade!')},()=>{});
  let firstDm=true;rt.ref('dmi/'+uid).on('value',s=>{const v=s.val()||{};
    if(!firstDm)for(const [k,m] of Object.entries(v)){const old=S.dmi[k];if(m&&m.un&&(!old||old.at!==m.at)){if(S.open===k&&ov.classList.contains('on')){rt.ref('dmi/'+uid+'/'+k+'/un').set(false).catch(()=>{})}else toast('💬 '+String(m.n||'Alguém').slice(0,24)+': '+(window.cwMod?cwMod.show(m.t):m.t),()=>openChat(k))}}
    firstDm=false;S.dmi=v;renderAll()},()=>{})}
function renderAll(){renderBadges();if(ov.classList.contains('on'))renderList();window.cwSocUpd&&window.cwSocUpd()}
(function wait(){if(window.cwUid&&W.me)start();else setTimeout(wait,800)})();

/* ---------- botão na tela (embaixo do PvP e da Voz) ---------- */
const chip=mk('button','cwchip','👥 Amigos');chip.type='button';chip.id='socChip';chip.title='Amigos e mensagens privadas';
chip.onclick=e=>{e.stopPropagation();chip.blur();openPanel()};
(function put(){const c=document.getElementById('cwChips');if(!c)return setTimeout(put,500);const lz=document.getElementById('cineLuz');c.insertBefore(chip,lz&&lz.parentNode===c?lz:null)})();

window.cwSoc={rel,addFriend,accept,unfriend,openChat,openPanel,ok:()=>!!uid};
})();
