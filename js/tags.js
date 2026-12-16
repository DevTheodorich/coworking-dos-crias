/* ============================================================
   Plaquinhas flutuantes (nomes, pets, salas) no estilo da referência
   + prompt de interação "[E] ação" na frente do jogador
   ============================================================ */
(function(){
const W=window.CWI;
const css=`
.tg .nm{background:rgba(24,24,28,.78)!important;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);color:#fff!important;border-radius:10px!important;padding:4px 10px!important;font:600 13px/1.25 Nunito,system-ui,sans-serif!important;border:1px solid rgba(255,255,255,.08)!important;box-shadow:0 4px 14px rgba(0,0,0,.25);width:auto!important;height:auto!important;display:block!important}
.tg .nm.me{color:#f6d77a!important}
.pettag .nm{font-size:11.5px!important;color:#fbe6c2!important;padding:2px 8px!important}
.lbl .nm{background:rgba(24,24,28,.6)!important;font-size:12px!important;letter-spacing:.02em;text-shadow:none!important}
.bub{background:rgba(255,255,255,.96)!important;border:0!important;border-radius:14px!important;box-shadow:0 6px 18px rgba(0,0,0,.25);font-weight:600}
.tg.cwP .nm{display:flex!important;align-items:center;gap:7px;font-size:12.5px!important;padding:5px 10px 5px 6px!important}
.tg.cwP .kc2{display:inline-grid;place-items:center;min-width:20px;height:20px;padding:0 4px;border-radius:5px;background:linear-gradient(#fafafa,#d8dae1);color:#1e2028;box-shadow:0 2px 0 #8f92a0,inset 0 -1px 0 #c0c3cc;font:800 11px ui-monospace,Menlo,monospace}
`;
const st=document.createElement('style');st.textContent=css;document.head.append(st);
const SIT='Sentar';
const L={h:SIT,c:SIT,u:SIT,b:SIT,j:SIT,k:SIT,i:'Sentar e assistir',g:SIT,I:'Pegar pipoca',O:'Assistir no Cine Livre','!':'Assistir no Cinema',H:'Assistir no Cinema',m:'Pegar guaraná','&':'Ver barraca',
  '8':'Jogar sinuca',';':'Entrar no stand de tiro',':':'Equipar blaster',P:'Escolher veículo',Z:'Ver sugestões',D:'Usar o PC',N:'Usar o PC',M:'Abrir o mural',C:'Pegar café',K:'Bancada do café',
  R:'Inspecionar Patch Panel',Q:'Configurar switch',X:'Ver mesa',V:'TV WORK',U:'Ver Chamados',G:'Quadro branco',B:'Estante',z:'Mesinha',p:'Planta'};
window.cwPromptLabels=L;
let last='';
function tick(){
  const P1=W.P1,map=W.map;if(!P1||!map)return;const e=W.tagFor('cw·prompt');e.classList.add('cwP');
  let txt='',pos=null;
  const busy=W.busy||W.mini||W.dlgOpen||(window.cwMenu&&cwMenu.isOpen())||P1.t<1||P1.sit;
  if(!busy){const f=W.frontTile();const t=map[f.y]?.[f.x];
    const o=[...W.others.values()].find(o=>o.n&&Math.round(o.tx)===f.x&&Math.round(o.ty)===f.y);
    if(o){txt='Ver perfil de '+o.n.split(' ')[0];pos=[f.x+.5,1.95,f.y+.5]}
    else{const fn=window.cwPromptFor&&window.cwPromptFor(t,f);txt=fn||L[t]||'';if(txt)pos=[f.x+.5,(t==='R'||t==='Q'?1.9:1.15)+(W.hAt?W.hAt(f.x+.5,f.y+.5):0),f.y+.5]}}
  if(!txt){e._w=null;e.style.display='none';last='';return}
  e._w=pos;e.style.display='';
  if(txt!==last){last=txt;e._n.textContent='';const k=document.createElement('span');k.className='kc2';k.textContent='E';e._n.append(k,document.createTextNode(txt))}}
setInterval(tick,120);
})();
// dica de teclas do rodapé: aparece só nos primeiros segundos (os atalhos ficam no menu M)
setTimeout(()=>{const h=document.querySelector('.hint');if(h){h.style.transition='opacity 1s';h.style.opacity='0';setTimeout(()=>h.style.display='none',1100)}},9000);
